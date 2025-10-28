import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/auth.guard';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { NoteService } from './note.service';

@UseGuards(AuthGuard)
@Controller('api/notes')
export class NoteController {
  constructor(private readonly noteService: NoteService) {}

  @Post()
  create(
    @Body() createNoteDto: CreateNoteDto,
    @Request() { user }: { user: { id: string } },
  ) {
    return this.noteService.create(user.id, createNoteDto);
  }

  @Get()
  @ApiQuery({ name: 'take', required: false, type: Number })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  findAll(
    @Request() { user }: { user: { id: string } },
    @Query('take', new ParseIntPipe({ optional: true })) take?: number,
    @Query('skip', new ParseIntPipe({ optional: true })) skip?: number,
  ) {
    return this.noteService.findAll(user.id, take, skip);
  }

  @Get(':noteId')
  findOne(
    @Request() { user }: { user: { id: string } },
    @Param('noteId') noteId: string,
  ) {
    return this.noteService.findOne(user.id, noteId);
  }

  @Patch(':noteId')
  update(
    @Request() { user }: { user: { id: string } },
    @Param('noteId') noteId: string,
    @Body() updateNoteDto: UpdateNoteDto,
  ) {
    return this.noteService.update(user.id, noteId, updateNoteDto);
  }

  @Delete(':noteId')
  remove(
    @Request() { user }: { user: { id: string } },
    @Param('noteId') noteId: string,
  ) {
    return this.noteService.remove(user.id, noteId);
  }
}
