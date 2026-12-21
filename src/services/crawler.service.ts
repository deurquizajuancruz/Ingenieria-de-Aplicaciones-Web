import { Injectable } from '@nestjs/common';
import { Job, JobDocument } from '../schemas/job.schema.js';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { PageDocument } from '../schemas/pageDocument.schema.js';
import { SiteDocument } from '../schemas/site.schema.js';
import { StateEnum } from '../schemas/job.schema.js';
import * as cheerio from 'cheerio';
import vm from 'node:vm';

@Injectable()
export class CrawlerService {

    constructor(
        @InjectModel(Job.name) private jobModel: Model<JobDocument>,
        @InjectModel(PageDocument.name) private pageDocumentModel: Model<PageDocument>
    ) { }

    async startJob(site: SiteDocument) {
        const job = await this.jobModel.create({
            siteId: site._id
        });
        this.crawl(site, job).catch(async (error) => {
            console.error('Fallo al crawlear el job', job._id, error);
            job.state = StateEnum.FAILED;
            job.finishedAt = new Date();
            await job.save();
        });
        return job;
    }

    private async crawl(site: SiteDocument, job: JobDocument) {
        const res = await fetch(site.url);

        if (!res.ok) {
            throw new Error(`Error HTTP: ${res.status}`);
        }

        const html = await res.text();
        const context = {
            cheerio: cheerio,
            request: { url: site.url },
            response: { body: html },
        };
        const code = site.extractor + '\nextract(request, response)';
        const result = vm.runInNewContext(code, context, { timeout: 1000 });
        // Array.isArray y no instanceof: el array se crea dentro del contexto de vm,
        // que tiene su propio constructor Array distinto al de este proceso.
        if (!Array.isArray(result)) {
            throw new Error('El extractor debe devolver un array');
        }
        console.log(result);

        // Paso 1: validar. Solo se guardan objetos; null, strings, números y arrays se descartan.
        // (typeof null y typeof [] también dan 'object', por eso los chequeos extra).
        const validItems = result.filter(
            (item) => typeof item === 'object' && item !== null && !Array.isArray(item),
        );
        const discarded = result.length - validItems.length;
        if (discarded > 0) {
            console.warn(`Job ${job._id}: ${discarded} item(s) descartados en ${site.url} (no son objetos)`);
        }

        // Paso 2: guardar todo en una sola operación.
        await this.pageDocumentModel.insertMany(
            validItems.map((item) => ({
                jobId: job._id,
                depthLevel: 0,
                route: site.url,
                data: item,
            })),
        );

        job.numberPages = 1;
        job.amountDocuments = validItems.length;
        job.state = StateEnum.COMPLETED;
        job.finishedAt = new Date();
        await job.save();
    }
}