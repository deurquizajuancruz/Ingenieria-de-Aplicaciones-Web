import { User, UserDocument } from '../schemas/user.schema.js';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findOrCreateBySub(sub: string) {
    return this.userModel.findOneAndUpdate(
      { sub },
      { $setOnInsert: { sub } },
      { upsert: true, returnDocument: 'after' },
    );
  }
}
