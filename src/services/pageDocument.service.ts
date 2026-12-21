import {
  PageDocument,
  PageDocumentDocument,
} from '../schemas/pageDocument.schema.js';
import { JobService } from './job.service.js';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';

@Injectable()
export class PageDocumentService {
  constructor(
    @InjectModel(PageDocument.name)
    private pageDocumentModel: Model<PageDocumentDocument>,
    private readonly jobService: JobService,
  ) { }

  async getPageDocumentsJob(
    jobId: mongoose.Types.ObjectId,
    userId: mongoose.Types.ObjectId,
  ) {
    await this.jobService.getJob(jobId, userId);
    return this.pageDocumentModel.find({ jobId: jobId });
  }

  async getPageDocumentsText(
    userId: mongoose.Types.ObjectId,
    text: string
  ) {
    const userJobs = await this.jobService.getUserJobs(userId);
    const userJobsId = userJobs.map((j) => j._id);
    text = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return await this.pageDocumentModel.find({ jobId: { $in: userJobsId }, searchText: { $regex: text, $options: 'i' } });
  }
}
