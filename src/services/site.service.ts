import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { Site, SiteDocument } from '../schemas/site.schema.js';
import { CreateSiteDto } from '../dtos/site/create-site.dto.js';
import { UserService } from './user.service.js';

@Injectable()
export class SiteService {
  constructor(
    @InjectModel(Site.name) private siteModel: Model<SiteDocument>,
    private readonly userService: UserService,
  ) {}

  async createSite(userId: mongoose.Types.ObjectId, data: CreateSiteDto) {
    return this.siteModel.create({ ...data, userId });
  }

  async getUserSites(userId: mongoose.Types.ObjectId) {
    if (!(await this.userService.existsUser(userId))) {
      throw new NotFoundException(`User ${userId.toString()} not found`);
    }
    return this.siteModel.find({ userId: userId });
  }

  async existsSite(siteId: mongoose.Types.ObjectId) {
    return (await this.siteModel.exists({ _id: siteId })) !== null;
  }

  async changeSiteStatus(siteId: mongoose.Types.ObjectId, userId: mongoose.Types.ObjectId) {
    const site = await this.siteModel.findById(siteId);
    if (site == null || !site.userId.equals(userId)) {
      throw new NotFoundException(
        `Site not found`,
      );
    }
    site.active = !site.active;
    return await site.save();
  }

  async existsUserSite(siteId: mongoose.Types.ObjectId, userId: mongoose.Types.ObjectId): Promise<boolean> {
    const site = await this.siteModel.findById(siteId);
    return site != null && site.userId.equals(userId);
  }
}
