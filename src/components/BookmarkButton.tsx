import { useEffect, useState } from 'react';
import { readBookmarks, toggleBookmark } from '../lib/notes';

export default function BookmarkButton({ lessonId, headingSlug }: { lessonId: string; headingSlug?: string }) {
  const [bookmarked, setBookmarked] = useState(false);
  useEffect(() => {
    setBookmarked(readBookmarks().some((bookmark) => bookmark.lessonId === lessonId && bookmark.headingSlug === headingSlug));
  }, [lessonId, headingSlug]);
  return <button type="button" className="button button-secondary button-small" aria-pressed={bookmarked} onClick={() => setBookmarked(toggleBookmark(lessonId, headingSlug).some((bookmark) => bookmark.lessonId === lessonId && bookmark.headingSlug === headingSlug))}>{bookmarked ? '✓ Bookmarked' : 'Bookmark lesson'}</button>;
}
