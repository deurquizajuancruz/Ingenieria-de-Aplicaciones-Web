import { User } from './user.schema.js';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';

export type SiteDocument = HydratedDocument<Site>;

@Schema({ timestamps: true })
export class Site {
  @Prop({ required: true, type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  userId: mongoose.Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  url: string;

  @Prop({ required: true, min: 1 })
  depth: number;

  @Prop({ required: true, min: 1 })
  frequencyHours: number;

  @Prop({ required: true })
  extractor: string;

  @Prop({ required: false })
  resolver?: string;

  @Prop({ default: true })
  active: boolean;

  @Prop({ default: Date.now })
  nextRunAt: Date;
}

export const SiteSchema = SchemaFactory.createForClass(Site);
SiteSchema.index({ active: 1, nextRunAt: 1 })
