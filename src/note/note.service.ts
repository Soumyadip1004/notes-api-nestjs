import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { tryCatch } from 'src/utils/try-catch.helper';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NoteService {
  private readonly logger = new Logger(NoteService.name);
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, createNoteDto: CreateNoteDto) {
    return tryCatch(
      async () => {
        const newNote = await this.prisma.note.create({
          data: { ...createNoteDto, userId },
        });

        this.logger.log(`New note has been created: ${newNote.id}`);

        return {
          message: 'Note created successfully',
          note: newNote,
        };
      },
      this.logger,
      'Failed to create note',
    );
  }

  findAll(userId: string, take?: number, skip?: number) {
    return tryCatch(
      async () => {
        const notes = await this.prisma.note.findMany({
          where: {
            userId,
          },
          take: take || 10,
          skip: skip || 0,
        });

        return {
          message: 'Notes retrieved successfully',
          notes,
        };
      },
      this.logger,
      'Failed to retrieve notes',
    );
  }

  findOne(userId: string, noteId: string) {
    return tryCatch(
      async () => {
        const note = await this.prisma.note.findFirst({
          where: {
            id: noteId,
            userId,
          },
        });

        if (!note) {
          throw new NotFoundException(
            'The requested note does not exist or has been deleted.',
          );
        }

        return {
          message: 'Note retrieved successfully',
          note,
        };
      },
      this.logger,
      'Failed to retrieve note',
    );
  }

  update(userId: string, noteId: string, updateNoteDto: UpdateNoteDto) {
    return tryCatch(
      async () => {
        const note = await this.prisma.note.findFirst({
          where: {
            id: noteId,
            userId,
          },
        });

        if (!note) {
          throw new NotFoundException(
            'The requested note does not exist or has been deleted.',
          );
        }

        const newNote = await this.prisma.note.update({
          where: {
            id: noteId,
          },
          data: updateNoteDto,
        });

        return {
          message: 'Note updated successfully',
          note: newNote,
        };
      },
      this.logger,
      'Failed to update note',
    );
  }

  remove(userId: string, noteId: string) {
    return tryCatch(
      async () => {
        const note = await this.prisma.note.findFirst({
          where: {
            id: noteId,
            userId,
          },
        });

        if (!note) {
          throw new NotFoundException('No record found to delete.');
        }

        const deletedNote = await this.prisma.note.delete({
          where: {
            id: noteId,
          },
        });

        return {
          message: 'Note deleted successfully',
          note: deletedNote,
        };
      },
      this.logger,
      'Failed to delete note',
    );
  }
}
