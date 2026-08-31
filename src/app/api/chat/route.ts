import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';
import {
  programsConfig,
  trainersConfig,
  membershipConfig,
  facilitiesConfig,
  scheduleConfig,
  contactConfig,
  brandConfig,
  heroConfig,
  trustConfig,
} from '@/config/demo-data';

interface KnowledgeChunk {
  id: string;
  category: string;
  title: string;
  content: string;
  keywords: string[];
}

let knowledgeBaseCache: KnowledgeChunk[] | null = null;

function getKnowledgeBase(): KnowledgeChunk[] {
  if (!knowledgeBaseCache) {
    knowledgeBaseCache = buildKnowledgeBase();
  }
  return knowledgeBaseCache;
}

function buildKnowledgeBase(): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = [];

  chunks.push({
    id: 'brand',
    category: 'general',
    title: 'About AURA FITNESS',
    content: `${brandConfig.name} is ${brandConfig.description} ${heroConfig.subheadline}`,
    keywords: ['about', 'gym', 'fitness', 'club', 'aura', 'what', 'who'],
  });

  trustConfig.values.forEach((v) => {
    chunks.push({
      id: `trust-${v.title}`,
      category: 'trust',
      title: v.title,
      content: `${v.title}: ${v.description}`,
      keywords: v.title.toLowerCase().split(/\s+/),
    });
  });

  programsConfig.forEach((p) => {
    chunks.push({
      id: `program-${p.slug}`,
      category: 'programs',
      title: p.title,
      content: `${p.title} — ${p.shortDescription} Duration: ${p.duration}. Frequency: ${p.frequency}. Difficulty: ${p.difficulty}. Category: ${p.category}. Suitable for: ${p.suitableFor.join(', ')}. Features: ${p.features.join(', ')}.`,
      keywords: [
        p.title.toLowerCase(),
        p.category,
        p.difficulty,
        ...p.suitableFor.map((s) => s.toLowerCase()),
      ],
    });
  });

  trainersConfig.forEach((t) => {
    chunks.push({
      id: `trainer-${t.slug}`,
      category: 'trainers',
      title: t.name,
      content: `${t.name} is ${t.role}. Specializations: ${t.specializations.join(', ')}. Experience: ${t.experience}. Clients coached: ${t.clients}. Certifications: ${t.certifications.join(', ')}. ${t.bio}`,
      keywords: [
        t.name.toLowerCase(),
        t.role.toLowerCase(),
        ...t.specializations.map((s) => s.toLowerCase()),
      ],
    });
  });

  membershipConfig.tiers.forEach((tier) => {
    const limitations = tier.limitations && tier.limitations.length > 0
      ? ` It does not include ${tier.limitations.map((l) => l.toLowerCase()).join(' or ')}.`
      : '';
    chunks.push({
      id: `membership-${tier.id}`,
      category: 'membership',
      title: `${tier.name} Membership`,
      content: `The ${tier.name} membership costs $${tier.price.monthly} per month or $${tier.price.annual} per year. ${tier.tagline}. It includes ${tier.features.map((f) => f.toLowerCase()).join(', ')}.${limitations}`,
      keywords: [
        tier.name.toLowerCase(),
        'membership',
        'price',
        'pricing',
        'plan',
        'cost',
        'monthly',
        'annual',
      ],
    });
  });

  const comparisonParts: string[] = [];
  membershipConfig.comparison.forEach((r) => {
    const tierEntries = Object.entries(r.tiers);
    const included = tierEntries.filter(([, v]) => v === true).map(([k]) => k);
    const excluded = tierEntries.filter(([, v]) => v === false).map(([k]) => k);
    const withValue = tierEntries.filter(([, v]) => typeof v === 'string').map(([k, v]) => `${k} (${v})`);

    let sentence = `${r.feature}: `;
    if (included.length === tierEntries.length) {
      sentence += `All plans include ${r.feature.toLowerCase()}.`;
    } else if (excluded.length === tierEntries.length) {
      sentence += `No plan includes ${r.feature.toLowerCase()}.`;
    } else {
      if (included.length > 0) sentence += `The ${included.join(' and ')} ${included.length === 1 ? 'plan includes' : 'plans include'} ${r.feature.toLowerCase()}.`;
      if (withValue.length > 0) {
        if (sentence.endsWith(': ')) sentence += `The ${withValue.map((v) => v.split(' ')[0]).join(' and ')} ${withValue.length === 1 ? 'plan includes' : 'plans include'} ${r.feature.toLowerCase()} at ${withValue.map((v) => v.substring(v.indexOf(' ') + 1)).join(' and ')}.`;
        else sentence += ` The ${withValue.map((v) => v.split(' ')[0]).join(' and ')} ${withValue.length === 1 ? 'plan includes' : 'plans include'} ${r.feature.toLowerCase()} at ${withValue.map((v) => v.substring(v.indexOf(' ') + 1)).join(' and ')}.`;
      }
    }
    comparisonParts.push(sentence);
  });

  chunks.push({
    id: 'membership-comparison',
    category: 'membership',
    title: 'Membership Comparison',
    content: comparisonParts.join(' '),
    keywords: ['compare', 'comparison', 'difference', 'between', 'tiers'],
  });

  membershipConfig.faq.forEach((f) => {
    chunks.push({
      id: `membership-faq-${f.question.slice(0, 30)}`,
      category: 'membership',
      title: f.question,
      content: `Q: ${f.question} A: ${f.answer}`,
      keywords: f.question.toLowerCase().split(/\s+/).slice(0, 5),
    });
  });

  facilitiesConfig.forEach((f) => {
    chunks.push({
      id: `facility-${f.id}`,
      category: 'facilities',
      title: f.name,
      content: `${f.name}: ${f.description} Features: ${f.features.join(', ')}. ${f.capacity ? `Capacity: ${f.capacity}.` : ''} ${f.hours ? `Hours: ${f.hours}.` : ''}`,
      keywords: [
        f.name.toLowerCase(),
        f.category,
        'facility',
        'facilities',
        'equipment',
      ],
    });
  });

  const uniqueCategories = [...new Set(scheduleConfig.classes.map((c) => c.category))];
  uniqueCategories.forEach((cat) => {
    const catClasses = scheduleConfig.classes.filter((c) => c.category === cat);
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const classList = catClasses
      .map((c) => `${c.name} with ${c.trainer} on ${dayNames[c.day - 1]} at ${c.time} (${c.duration}min, ${c.intensity})`)
      .join('; ');
    chunks.push({
      id: `schedule-${cat}`,
      category: 'schedule',
      title: `${cat} Classes`,
      content: `${cat} classes: ${classList}`,
      keywords: [cat.toLowerCase(), 'class', 'classes', 'schedule', 'timetable'],
    });
  });

  chunks.push({
    id: 'contact',
    category: 'contact',
    title: 'Contact Information',
    content: `Address: ${contactConfig.address.street}, ${contactConfig.address.city}, ${contactConfig.address.state} ${contactConfig.address.zip}. Phone: ${contactConfig.phone}. Email: ${contactConfig.email}. Hours: Weekdays ${contactConfig.hours.weekday}, Saturday ${contactConfig.hours.saturday}, Sunday ${contactConfig.hours.sunday}.`,
    keywords: ['contact', 'address', 'phone', 'email', 'hours', 'location', 'where', 'directions'],
  });

  contactConfig.social.forEach((s) => {
    chunks.push({
      id: `social-${s.name.toLowerCase()}`,
      category: 'contact',
      title: s.name,
      content: `Find us on ${s.name}: ${s.href}`,
      keywords: [s.name.toLowerCase(), 'social', 'follow'],
    });
  });

  return chunks;
}

function localSearch(query: string, chunks: KnowledgeChunk[], topK = 3): KnowledgeChunk[] {
  const q = query.toLowerCase();
  const queryTerms = q.split(/\s+/).filter((t) => t.length > 2);

  const scored = chunks.map((chunk) => {
    let score = 0;
    const titleLower = chunk.title.toLowerCase();
    const contentLower = chunk.content.toLowerCase();

    queryTerms.forEach((term) => {
      if (titleLower.includes(term)) score += 3;
      if (contentLower.includes(term)) score += 1;
      chunk.keywords.forEach((kw) => {
        if (kw.includes(term) || term.includes(kw)) score += 2;
      });
    });

    if (q.includes('price') || q.includes('cost') || q.includes('how much')) {
      if (chunk.category === 'membership') score += 4;
    }
    if (q.includes('class') || q.includes('schedule')) {
      if (chunk.category === 'schedule') score += 4;
    }
    if (q.includes('trainer') || q.includes('coach')) {
      if (chunk.category === 'trainers') score += 4;
    }
    if (q.includes('facilit') || q.includes('equipment')) {
      if (chunk.category === 'facilities') score += 4;
    }
    if (q.includes('program') || q.includes('training')) {
      if (chunk.category === 'programs') score += 4;
    }
    if (q.includes('hour') || q.includes('open') || q.includes('when')) {
      if (chunk.id === 'contact') score += 4;
    }
    if (q.includes('where') || q.includes('location') || q.includes('address')) {
      if (chunk.id === 'contact') score += 5;
    }

    return { chunk, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.chunk);
}

async function cohereRetrieve(query: string, chunks: KnowledgeChunk[]): Promise<KnowledgeChunk[]> {
  const apiKey = process.env.COHERE_API_KEY;
  if (!apiKey) return localSearch(query, chunks);

  try {
    const res = await fetch('https://api.cohere.ai/v1/rerank', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'rerank-english-v3.0',
        query,
        documents: chunks.map((c) => c.content),
        top_n: 3,
        return_documents: false,
      }),
    });

    if (!res.ok) return localSearch(query, chunks);

    const data = await res.json();
    const indices = (data.results || []).map((r: { index: number }) => r.index);
    return indices.map((i: number) => chunks[i]).filter(Boolean);
  } catch {
    return localSearch(query, chunks);
  }
}

async function cohereGenerate(query: string, context: string): Promise<string> {
  const apiKey = process.env.COHERE_API_KEY;
  if (!apiKey) return '';

  try {
    const res = await fetch('https://api.cohere.ai/v1/chat', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'command-r',
        message: query,
        documents: [{ text: context }],
        preamble: `You are a helpful assistant for AURA FITNESS, a premium gym. Answer questions about programs, trainers, membership, facilities, schedules, and contact info. Be concise and friendly. Never output raw data, boolean values (true/false), or JSON-like structures. Always answer in natural, conversational sentences. Compare plans using phrases like 'The Essential plan does not include...' or 'Both Performance and Elite include...'. If you don't know, say so.`,
        temperature: 0.3,
        max_tokens: 500,
      }),
    });

    if (!res.ok) return '';

    const data = await res.json();
    return data.text || '';
  } catch {
    return '';
  }
}

function generateLocalResponse(query: string, relevantChunks: KnowledgeChunk[]): string {
  if (relevantChunks.length === 0) {
    return "I'm not sure about that. I can help with programs, trainers, membership pricing, facilities, class schedules, and contact information. What would you like to know?";
  }

  const greetings = ['hi', 'hello', 'hey', 'good morning', 'good evening'];
  if (greetings.some((g) => query.toLowerCase().startsWith(g))) {
    return `Hello! Welcome to ${brandConfig.name}. I can help you with:\n\n- Training programs & schedules\n- Trainer information\n- Membership plans & pricing\n- Facility details\n- Contact & location info\n\nWhat would you like to know?`;
  }

  const relevant = relevantChunks[0];
  let response = relevant.content;

  if (response.length > 500) {
    response = response.slice(0, 497) + '...';
  }

  return response;
}

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(ip, 'chat', 30, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 10000) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 });
    }

    const { message } = await request.json();

    if (!message || typeof message !== 'string' || message.length > 500 || message.length < 1) {
      return NextResponse.json({ error: 'Message required (1-500 chars)' }, { status: 400 });
    }

    const knowledgeBase = getKnowledgeBase();
    const relevantChunks = await cohereRetrieve(message, knowledgeBase);

    const context = relevantChunks.map((c) => c.content).join('\n\n');
    const cohereResponse = await cohereGenerate(message, context);

    const response = cohereResponse || generateLocalResponse(message, relevantChunks);

    return NextResponse.json({
      response,
      sources: relevantChunks.map((c) => ({
        id: c.id,
        category: c.category,
        title: c.title,
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
