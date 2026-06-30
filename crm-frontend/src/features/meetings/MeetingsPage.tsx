import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/api/axios';
import { Meeting } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime } from '@/lib/utils';
import { Calendar, MapPin, Video, Users, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CreateMeetingModal } from './CreateMeetingModal';

export function MeetingsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const { data: calendar, isLoading } = useQuery({
    queryKey: ['meetings', 'calendar', year, month],
    queryFn: () => api.get(`/meetings/calendar?year=${year}&month=${month}`).then((r) => r.data.data),
  });

  function prevMonth() {
    if (month === 1) { setYear((y) => y - 1); setMonth(12); }
    else setMonth((m) => m - 1);
  }
  function nextMonth() {
    if (month === 12) { setYear((y) => y + 1); setMonth(1); }
    else setMonth((m) => m + 1);
  }

  const MONTHS = ['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr'];

  return (
    <div className="space-y-6">
      {showCreate && <CreateMeetingModal onClose={() => setShowCreate(false)} />}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold">Uchrashuvlar</h1>
        <div className="flex items-center gap-3">
          <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-muted">←</button>
          <span className="font-semibold min-w-32 text-center">{MONTHS[month - 1]} {year}</span>
          <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-muted">→</button>
          <Button onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Yangi Uchrashuv
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-muted-foreground">Yuklanmoqda...</div>
      ) : !calendar || !Object.keys(calendar).length ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground">Bu oyda uchrashuvlar yo'q</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(calendar).sort(([a], [b]) => a.localeCompare(b)).map(([date, meetings]) => (
            <div key={date}>
              <h3 className="text-sm font-semibold text-muted-foreground mb-2">{date}</h3>
              <div className="space-y-2">
                {(meetings as Meeting[]).map((meeting) => (
                  <Card key={meeting.id}>
                    <CardContent className="py-3 px-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Calendar className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{meeting.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{formatDateTime(meeting.dateTime)}</p>
                          <div className="flex items-center gap-3 mt-2 flex-wrap">
                            {meeting.location && (
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <MapPin className="h-3 w-3" />{meeting.location}
                              </span>
                            )}
                            {meeting.onlineLink && (
                              <a href={meeting.onlineLink} target="_blank" rel="noreferrer"
                                className="flex items-center gap-1 text-xs text-primary hover:underline">
                                <Video className="h-3 w-3" />Online
                              </a>
                            )}
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Users className="h-3 w-3" />{meeting.attendees?.length ?? 0} kishi
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
