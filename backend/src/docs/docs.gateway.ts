import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { DocsService } from './docs.service';

// Simple Socket.IO gateway for real-time collaborative editing
@WebSocketGateway({ cors: { origin: '*' } })
export class DocsGateway {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly docsService: DocsService) {}

  @SubscribeMessage('doc.join')
  async handleJoin(@MessageBody() payload: { docId: number }, @ConnectedSocket() client: Socket) {
    const room = `doc:${String(payload.docId)}`;
    await client.join(room);
    const doc = await this.docsService.getByIdWithoutOwnerCheck(payload.docId);
    client.emit('doc.state', { content: doc.content, version: doc.version });
  }

  @SubscribeMessage('doc.update')
  async handleUpdate(
    @MessageBody() payload: { docId: number; content: string; version?: number },
    @ConnectedSocket() client: Socket,
  ) {
    const { doc } = await this.docsService.applyUpdate(payload.docId, payload.content, payload.version);
    const room = `doc:${String(payload.docId)}`;
    client.to(room).emit('doc.update', { content: doc.content, version: doc.version });
    client.emit('doc.ack', { version: doc.version });
  }
}

