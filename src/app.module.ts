import { AuthModule } from './auth/auth.module.js';
import { JobController } from './controllers/job.controller.js';
import { PageDocumentController } from './controllers/pageDocument.controller.js';
import { SearchController } from './controllers/search.controller.js';
import { SiteController } from './controllers/site.controller.js';
import { UserController } from './controllers/user.controller.js';
import { Job, JobSchema } from './schemas/job.schema.js';
import {
  PageDocument,
  PageDocumentSchema,
} from './schemas/pageDocument.schema.js';
import { Site, SiteSchema } from './schemas/site.schema.js';
import { User, UserSchema } from './schemas/user.schema.js';
import { CrawlerService } from './services/crawler.service.js';
import { JobService } from './services/job.service.js';
import { PageDocumentService } from './services/pageDocument.service.js';
import { SiteService } from './services/site.service.js';
import { UserService } from './services/user.service.js';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGODB_URI'),
      }),
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Site.name, schema: SiteSchema },
      { name: PageDocument.name, schema: PageDocumentSchema },
      { name: Job.name, schema: JobSchema },
    ]),
    AuthModule, ScheduleModule.forRoot()
  ],
  controllers: [
    UserController,
    SiteController,
    JobController,
    PageDocumentController,
    SearchController
  ],
  providers: [UserService, SiteService, JobService, PageDocumentService, CrawlerService],
})
export class AppModule {}
