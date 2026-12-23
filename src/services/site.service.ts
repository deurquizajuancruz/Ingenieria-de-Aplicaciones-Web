import { CreateSiteDto } from '../dtos/site/create-site.dto.js';
import { validateSnippet } from '../helpers/validate-snippet.js';
import { Site, SiteDocument } from '../schemas/site.schema.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';

@Injectable()
export class SiteService {
  constructor(
    @InjectModel(Site.name) private siteModel: Model<SiteDocument>,
  ) {}

  async createSite(userId: mongoose.Types.ObjectId, data: CreateSiteDto) {
    validateSnippet('Document extractor', data.extractor, 'extract');
    if (data.resolver) {
      validateSnippet('Page resolver', data.resolver, 'pageResolver');
    }
    return this.siteModel.create({ ...data, userId });
  }

  async getUserSites(userId: mongoose.Types.ObjectId) {
    return this.siteModel.find({ userId: userId });
  }

  async changeSiteStatus(siteId: mongoose.Types.ObjectId, userId: mongoose.Types.ObjectId) {
    const site = await this.siteModel.findById(siteId);
    if (site == null || !site.userId.equals(userId)) {
      throw new NotFoundException(
        `Site not found`,
      );
    }
    site.active = !site.active;
    if (site.active) {
      site.nextRunAt = new Date();
    }
    return await site.save();
  }

  async existsUserSite(
    siteId: mongoose.Types.ObjectId,
    userId: mongoose.Types.ObjectId,
  ) {
    return (await this.siteModel.exists({ _id: siteId, userId })) !== null;
  }
}
