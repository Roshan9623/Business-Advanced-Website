import { notFound } from 'next/navigation';
import ResourceManager from '@/components/admin/ResourceManager';
import { RESOURCE_MAP } from '@/lib/resources';

export default function Page({ params }: { params: { resource: string } }) {
  if (!RESOURCE_MAP[params.resource]) notFound();
  return <ResourceManager key={params.resource} resourceKey={params.resource} />;
}
