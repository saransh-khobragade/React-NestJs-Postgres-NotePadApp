import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentEntity } from './doc.entity';
import { DocsService } from './docs.service';
import { DocsController } from './docs.controller';
import { DocsGateway } from './docs.gateway';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentEntity])],
  providers: [DocsService, DocsGateway],
  controllers: [DocsController],
})
export class DocsModule {}

