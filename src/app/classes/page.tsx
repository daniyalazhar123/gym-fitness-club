import type { Metadata } from 'next';
import { ClassesPageClient } from './classes-client';

export const metadata: Metadata = {
  title: 'Class Schedule',
  description: 'View our weekly class schedule. Filter by day, type, trainer, and intensity. Book your spot online.',
};

export default function ClassesPage() {
  return <ClassesPageClient />;
}