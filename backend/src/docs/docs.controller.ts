import { Controller, Post, Get, Param, Body, UseGuards, Req } from '@nestjs/common';
import { DocsService } from './docs.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CreateDocDto } from './dto/create-doc.dto';

@Controller('api/docs')
@UseGuards(JwtAuthGuard)
export class DocsController {
  constructor(private readonly docsService: DocsService) {}

  @Post()
  async create(@Req() req: any, @Body() dto: CreateDocDto) {
    const userId = req.user.sub as number;
    const doc = await this.docsService.create(userId, dto);
    return { success: true, data: doc };
  }

  @Get()
  async list(@Req() req: any) {
    const userId = req.user.sub as number;
    const docs = await this.docsService.listForUser(userId);
    return { success: true, data: docs };
  }

  @Get(':id')
  async getById(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.sub as number;
    const doc = await this.docsService.getById(userId, Number(id));
    return { success: true, data: doc };
  }
}

