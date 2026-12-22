import { User, UserDocument } from '../schemas/user.schema.js';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'node:crypto';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) { }

  async findOrCreateBySub(sub: string) {
    return this.userModel.findOneAndUpdate(
      { sub },
      { $setOnInsert: { sub } },
      { upsert: true, returnDocument: 'after' },
    );
  }

  async generateApiKey(sub: string) {
    const apiKey = randomUUID();
    await this.userModel.updateOne({ sub }, { $set: { apiKey } }, { upsert: true });
    return { apiKey };
  }

  async findByApiKey(apiKey: string) {
    return this.userModel.findOne({apiKey});
  }
}
