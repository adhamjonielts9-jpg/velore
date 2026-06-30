import { prisma } from '../../database/prisma/prisma.client';
import { NotFoundError } from '../../common/errors/app.error';
import { CreateMeetingDto, UpdateMeetingDto, MeetingQueryDto, CalendarQueryDto } from './dto/meeting.dto';
import { logActivity } from '../../common/utils/activity-log.util';
import { getPaginationMeta, getPaginationSkip } from '../../common/utils/pagination.util';
import { Request } from 'express';

const MEETING_INCLUDE = {
  createdBy: { select: { id: true, fullName: true, avatarUrl: true } },
  attendees: {
    include: { user: { select: { id: true, fullName: true, avatarUrl: true } } },
  },
};

export class MeetingsService {
  async findAll(query: MeetingQueryDto) {
    const skip = getPaginationSkip(query.page, query.limit);
    const where: any = {
      ...(query.from || query.to
        ? { dateTime: { ...(query.from ? { gte: query.from } : {}), ...(query.to ? { lte: query.to } : {}) } }
        : {}),
      ...(query.search ? { title: { contains: query.search, mode: 'insensitive' } } : {}),
    };

    const [meetings, total] = await Promise.all([
      prisma.meeting.findMany({ where, skip, take: query.limit, orderBy: { dateTime: 'asc' }, include: MEETING_INCLUDE }),
      prisma.meeting.count({ where }),
    ]);

    return { data: meetings, meta: getPaginationMeta(total, query.page, query.limit) };
  }

  async getCalendar(query: CalendarQueryDto) {
    const from = new Date(query.year, query.month - 1, 1);
    const to = new Date(query.year, query.month, 0, 23, 59, 59);

    const meetings = await prisma.meeting.findMany({
      where: { dateTime: { gte: from, lte: to } },
      orderBy: { dateTime: 'asc' },
      include: MEETING_INCLUDE,
    });

    // Sana bo'yicha guruhlash
    const calendar: Record<string, typeof meetings> = {};
    for (const meeting of meetings) {
      const dateKey = meeting.dateTime.toISOString().split('T')[0];
      if (!calendar[dateKey]) calendar[dateKey] = [];
      calendar[dateKey].push(meeting);
    }

    return calendar;
  }

  async findById(id: string) {
    const meeting = await prisma.meeting.findUnique({ where: { id }, include: MEETING_INCLUDE });
    if (!meeting) throw new NotFoundError('Uchrashuv');
    return meeting;
  }

  async create(dto: CreateMeetingDto, actorId: string, req: Request) {
    // Qatnashuvchilar mavjudligini tekshirish
    const users = await prisma.user.findMany({ where: { id: { in: dto.attendeeIds } } });
    if (users.length !== dto.attendeeIds.length) throw new NotFoundError('Bir yoki bir nechta qatnashuvchi');

    const meeting = await prisma.meeting.create({
      data: {
        title: dto.title,
        description: dto.description,
        dateTime: dto.dateTime,
        location: dto.location,
        onlineLink: dto.onlineLink,
        createdById: actorId,
        attendees: {
          create: dto.attendeeIds.map((userId) => ({ userId })),
        },
      },
      include: MEETING_INCLUDE,
    });

    await logActivity({ userId: actorId, action: 'CREATE_MEETING', entityType: 'MEETING', entityId: meeting.id, description: `Uchrashuv: ${meeting.title}`, req });
    return meeting;
  }

  async update(id: string, dto: UpdateMeetingDto, actorId: string, req: Request) {
    const meeting = await prisma.meeting.findUnique({ where: { id } });
    if (!meeting) throw new NotFoundError('Uchrashuv');

    const updated = await prisma.$transaction(async (tx) => {
      const m = await tx.meeting.update({
        where: { id },
        data: {
          ...(dto.title !== undefined ? { title: dto.title } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
          ...(dto.dateTime !== undefined ? { dateTime: dto.dateTime } : {}),
          ...(dto.location !== undefined ? { location: dto.location } : {}),
          ...(dto.onlineLink !== undefined ? { onlineLink: dto.onlineLink } : {}),
        },
      });

      if (dto.attendeeIds) {
        await tx.meetingAttendee.deleteMany({ where: { meetingId: id } });
        await tx.meetingAttendee.createMany({
          data: dto.attendeeIds.map((userId) => ({ meetingId: id, userId })),
        });
      }

      return m;
    });

    await logActivity({ userId: actorId, action: 'UPDATE_MEETING', entityType: 'MEETING', entityId: id, description: `Uchrashuv yangilandi: ${meeting.title}`, req });
    return this.findById(id);
  }

  async delete(id: string, actorId: string, req: Request) {
    const meeting = await prisma.meeting.findUnique({ where: { id } });
    if (!meeting) throw new NotFoundError('Uchrashuv');
    await prisma.meeting.delete({ where: { id } });
    await logActivity({ userId: actorId, action: 'DELETE_MEETING', entityType: 'MEETING', entityId: id, description: `Uchrashuv o'chirildi: ${meeting.title}`, req });
  }
}

export const meetingsService = new MeetingsService();
