import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from '../schemas/user.schema.js';
import { Model } from 'mongoose';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  // Devuelve el usuario del sub de Auth0; si es su primer acceso, lo crea.
  async findOrCreateBySub(sub: string) {
    return this.userModel.findOneAndUpdate(
      { sub },
      { $setOnInsert: { sub } },
      { upsert: true, new: true },
    );
  }
}
