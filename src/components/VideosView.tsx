import React, { useMemo, useState } from 'react';
import { ExternalLink, PlayCircle, Search, WifiOff } from 'lucide-react';
import { COURSE_MAP, COURSES, YOUTUBE_VIDEOS } from '../data/coursesMeta';
import { CourseCode } from '../types';

interface VideosViewProps {
  largeFont: boolean;
  isOffline: boolean;
}

export const VideosView: React.FC<VideosViewProps> = ({ largeFont, isOffline }) => {
  const [selectedCourse, setSelectedCourse] = useState<CourseCode | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const filteredVideos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return YOUTUBE_VIDEOS.filter((v) => {
      if (selectedCourse !== 'ALL' && v.courseCode !== selectedCourse) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q) ||
        v.channel.toLowerCase().includes(q) ||
        v.courseCode.toLowerCase().includes(q)
      );
    });
  }, [selectedCourse, search]);

  const groupedByCourse = useMemo(() => {
    const map = new Map<CourseCode, typeof filteredVideos>();
    for (const v of filteredVideos) {
      const list = map.get(v.courseCode) || [];
      list.push(v);
      map.set(v.courseCode, list);
    }
    return Array.from(map.entries());
  }, [filteredVideos]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#0E7C7B] dark:text-[#38B2AC]">
            CURATED VIDEO LECTURES · OPENS ON YOUTUBE
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-[#0F2A44] dark:text-white">
            Recommended YouTube Videos by Course & Topic
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            High-yield concept explanations matched to your 8 exam courses. Links open in a new tab.
          </p>
        </div>

        {isOffline && (
          <div className="flex items-center gap-2 rounded-lg border border-[#C99A2B]/40 bg-[#C99A2B]/10 px-3 py-2 text-xs font-medium text-[#8A6612] dark:text-[#E5B84B]">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>Internet required to stream external YouTube videos</span>
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-7">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search video title, topic, or channel (e.g. Ninja Nerd, Brachial Plexus)..."
            aria-label="Search videos"
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0E7C7B] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="sm:col-span-5">
          <select
            aria-label="Filter videos by course"
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value as CourseCode | 'ALL')}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0E7C7B] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="ALL">All 8 Courses ({YOUTUBE_VIDEOS.length} videos)</option>
            {COURSES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Sections */}
      {groupedByCourse.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#111C2E] dark:text-slate-400">
          No video recommendations match your search.
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {groupedByCourse.map(([courseCode, videos]) => (
            <section
              key={courseCode}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111C2E]"
            >
              <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="font-mono text-xs font-semibold text-[#0E7C7B] dark:text-[#38B2AC]">
                  {courseCode}
                </div>
                <h2 className="font-display text-lg font-bold text-[#0F2A44] dark:text-white">
                  {COURSE_MAP[courseCode].title}
                </h2>
              </div>

              <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                {videos.map((video) => (
                  <a
                    key={video.id}
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-[58px] flex-col gap-2 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <PlayCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#0E7C7B] transition-transform group-hover:scale-105 dark:text-[#38B2AC]" />
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {video.topic}
                          </span>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span>{video.channel}</span>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span className="font-mono tabular-nums">{video.duration}</span>
                        </div>
                        <p
                          className={`mt-0.5 font-semibold text-[#0F2A44] group-hover:text-[#0E7C7B] dark:text-slate-100 dark:group-hover:text-[#38B2AC] ${
                            largeFont ? 'text-base' : 'text-sm'
                          }`}
                        >
                          {video.title}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F2A44] transition-colors group-hover:border-[#0E7C7B] group-hover:text-[#0E7C7B] sm:self-center whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-200 dark:group-hover:border-[#38B2AC] dark:group-hover:text-[#38B2AC]">
                      <span>Open YouTube</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </span>
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
