import { Injectable, OnModuleInit } from '@nestjs/common';
import { Job, JobDocument } from '../schemas/job.schema.js';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { PageDocument } from '../schemas/pageDocument.schema.js';
import { Site, SiteDocument } from '../schemas/site.schema.js';
import { StateEnum } from '../schemas/job.schema.js';
import * as cheerio from 'cheerio';
import vm from 'node:vm';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class CrawlerService implements OnModuleInit {
    private static readonly MAX_PAGES = 100;
    private static readonly HOUR_MS = 3600000;

    constructor(
        @InjectModel(Job.name) private jobModel: Model<JobDocument>,
        @InjectModel(PageDocument.name) private pageDocumentModel: Model<PageDocument>,
        @InjectModel(Site.name) private siteModel: Model<SiteDocument>
    ) { }

    async onModuleInit() {
        await this.jobModel.updateMany(
            { state: StateEnum.IN_PROGRESS },
            { $set: { state: StateEnum.FAILED } },
        );
    }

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
        const homeUrl = new URL(site.url);
        homeUrl.hash = '';

        const queue: { url: string; depthLevel: number }[] = [{ url: homeUrl.href, depthLevel: 0 }];
        const visited = new Set<string>([homeUrl.href]);
        job.numberPages = 0;
        job.amountDocuments = 0;

        while (queue.length > 0 && job.numberPages < CrawlerService.MAX_PAGES) {
            const { url, depthLevel } = queue.shift()!;

            try {
                const page = await this.processPage(site, job, url, depthLevel);
                job.numberPages++;
                job.amountDocuments += page.amountDocuments;
                await job.save();

                if (depthLevel + 1 < site.depth) {
                    for (const link of this.extractLinks(site, page.html, url)) {
                        if (!visited.has(link)) {
                            visited.add(link);
                            queue.push({ url: link, depthLevel: depthLevel + 1 });
                        }
                    }
                }
            } catch (error) {
                if (depthLevel === 0) {
                    throw error;
                }
                console.warn(`Job ${job._id}: se salteó ${url}`, error instanceof Error ? error.message : error);
            }
        }

        job.state = StateEnum.COMPLETED;
        job.finishedAt = new Date();
        await job.save();
    }

    private async processPage(
        site: SiteDocument,
        job: JobDocument,
        url: string,
        depthLevel: number,
    ): Promise<{ html: string; amountDocuments: number }> {
        const res = await fetch(url);

        if (!res.ok) {
            throw new Error(`Error HTTP: ${res.status}`);
        }

        const html = await res.text();
        const context = {
            cheerio: cheerio,
            request: { url },
            response: { body: html },
        };
        const code = site.extractor + '\nextract(request, response)';
        const result = vm.runInNewContext(code, context, { timeout: 1000 });
        if (!Array.isArray(result)) {
            throw new Error('El extractor debe devolver un array');
        }

        const validItems = result.filter(
            (item) => typeof item === 'object' && item !== null && !Array.isArray(item),
        );
        const discarded = result.length - validItems.length;
        if (discarded > 0) {
            console.warn(`Job ${job._id}: ${discarded} item(s) descartados en ${url} (no son objetos)`);
        }

        await this.pageDocumentModel.insertMany(
            validItems.map((item) => ({
                jobId: job._id,
                depthLevel,
                route: url,
                data: item,
                searchText: this.buildSearchText(item),
            })),
        );

        return { html, amountDocuments: validItems.length };
    }

    private buildSearchText(value: unknown): string {
        if (typeof value === 'string') {
            return value.trim();
        }
        if (typeof value === 'number' || typeof value === 'boolean') {
            return String(value);
        }
        if (Array.isArray(value)) {
            return value
                .map((v) => this.buildSearchText(v))
                .filter((text) => text !== '')
                .join(' ');
        }
        if (typeof value === 'object' && value !== null) {
            return this.buildSearchText(Object.values(value));
        }
        return '';
    }

    private extractLinks(site: SiteDocument, html: string, pageUrl: string): string[] {
        let rawLinks: unknown;

        if (site.resolver) {
            const context = {
                cheerio: cheerio,
                request: { url: pageUrl },
                response: { body: html },
            };
            const code = site.resolver + '\npageResolver(request, response)';
            rawLinks = vm.runInNewContext(code, context, { timeout: 1000 });
        } else {
            const $ = cheerio.load(html);
            rawLinks = $('a').map((i, el) => $(el).attr('href')).get();
        }

        if (!Array.isArray(rawLinks)) {
            throw new Error('El resolver debe devolver un array');
        }

        const siteHostname = new URL(site.url).hostname;
        const links = new Set<string>();

        for (const href of rawLinks) {
            if (typeof href !== 'string') {
                continue;
            }

            let url: URL;
            try {
                url = new URL(href, pageUrl);
            } catch {
                continue;
            }

            if (url.protocol !== 'http:' && url.protocol !== 'https:') {
                continue;
            }
            if (url.hostname !== siteHostname) {
                continue;
            }

            url.hash = '';
            links.add(url.href);
        }

        return [...links];
    }

    @Cron(CronExpression.EVERY_MINUTE)
    private async scheduleJobs() {
        const now = Date.now();
        const sites = await this.siteModel.find({
            active: true, nextRunAt: { $lte: new Date(now) }
        });
        for (const site of sites) {
            try {
                site.nextRunAt = new Date(now + (site.frequencyHours * CrawlerService.HOUR_MS));
                await site.save();
                await this.startJob(site);
            } catch (error) {
                console.error(`No se pudo programar el crawl del sitio ${site._id}`, error);
            }
        }
    }
}