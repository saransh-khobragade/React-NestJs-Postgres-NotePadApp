import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentEntity } from './doc.entity';
import { CreateDocDto } from './dto/create-doc.dto';

@Injectable()
export class DocsService {
  constructor(
    @InjectRepository(DocumentEntity)
    private readonly documentsRepository: Repository<DocumentEntity>,
  ) {}

  async create(userId: number, dto: CreateDocDto): Promise<DocumentEntity> {
    const doc = this.documentsRepository.create({
      userId,
      title: dto.title,
      content: dto.content ?? '',
    });
    return this.documentsRepository.save(doc);
  }

  async listForUser(userId: number): Promise<DocumentEntity[]> {
    return this.documentsRepository.find({ where: { userId }, order: { updatedAt: 'DESC' } });
  }

  async getById(userId: number, id: number): Promise<DocumentEntity> {
    const doc = await this.documentsRepository.findOne({ where: { id } });
    if (!doc) {
      throw new NotFoundException('Document not found');
    }
    if (doc.userId !== userId) {
      // For simplicity, only owners can access. Sharing via link will be handled via WebSocket join without auth check of owner.
      // If needed, extend with shared permissions.
      // For REST fetch, allow reading if owner; others can use WebSocket join with just doc id.
      throw new ForbiddenException('Not allowed');
    }
    return doc;
  }

  async getByIdWithoutOwnerCheck(id: number): Promise<DocumentEntity> {
    const doc = await this.documentsRepository.findOne({ where: { id } });
    if (!doc) {
      throw new NotFoundException('Document not found');
    }
    return doc;
  }

  async applyUpdate(id: number, newContent: string, baseVersion?: number): Promise<{ doc: DocumentEntity; applied: boolean }> {
    const doc = await this.documentsRepository.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Document not found');

    // Minimal optimistic locking: if baseVersion provided and mismatched, still overwrite but mark not applied cleanly.
    const applied = baseVersion === undefined || baseVersion === doc.version;
    doc.content = newContent;
    doc.version = doc.version + 1;
    const saved = await this.documentsRepository.save(doc);
    return { doc: saved, applied };
  }
}

