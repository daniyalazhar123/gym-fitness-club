import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

import asyncio
from database import init_db, get_pool
from services.embeddings import embed

KNOWLEDGE_CHUNKS = [
    {"content": "AURA FITNESS is a premium gym and fitness club dedicated to helping members achieve their health and fitness goals through expert coaching and state-of-the-art facilities.", "metadata": {"category": "general", "title": "About AURA FITNESS"}},
    {"content": "Expert Coaching: Our certified trainers provide personalized guidance to help you reach your goals safely and effectively.", "metadata": {"category": "trust", "title": "Expert Coaching"}},
    {"content": "Modern Equipment: We invest in the latest fitness technology and equipment to ensure you have everything needed for a great workout.", "metadata": {"category": "trust", "title": "Modern Equipment"}},
    {"content": "Flexible Scheduling: We offer classes throughout the day to fit your busy lifestyle, from early morning to late evening.", "metadata": {"category": "trust", "title": "Flexible Scheduling"}},
    {"content": "Nutrition Guidance: Our experts help you fuel your body properly to maximize results and maintain a healthy lifestyle.", "metadata": {"category": "trust", "title": "Nutrition Guidance"}},
    {"content": "Track Progress: Monitor your fitness journey with our tools and get data-driven insights to optimize your training.", "metadata": {"category": "trust", "title": "Track Progress"}},
    {"content": "Power Lifting program: Build raw strength with compound movements and progressive overload. Duration: 8 weeks. Frequency: 3x/week. Difficulty: Advanced. Suitable for: Strength Athletes. Features: Squat, Deadlift, Bench Press technique.", "metadata": {"category": "programs", "title": "Power Lifting"}},
    {"content": "HIIT Cardio program: High-intensity interval training for maximum calorie burn and cardiovascular fitness. Duration: 6 weeks. Frequency: 4x/week. Difficulty: Intermediate. Suitable for: Weight Loss, General Fitness. Features: Heart Rate Zones, Recovery Protocols.", "metadata": {"category": "programs", "title": "HIIT Cardio"}},
    {"content": "Functional Training program: Movement-based training for everyday activities and athletic performance. Duration: 10 weeks. Frequency: 3x/week. Difficulty: Beginner. Suitable for: General Fitness, Rehabilitation. Features: Mobility Work, Core Stability.", "metadata": {"category": "programs", "title": "Functional Training"}},
    {"content": "Olympic Weightlifting program: Master the snatch and clean & jerk with progressive skill development. Duration: 12 weeks. Frequency: 4x/week. Difficulty: Advanced. Suitable for: Competition Athletes. Features: Technique Drills, Competition Prep.", "metadata": {"category": "programs", "title": "Olympic Weightlifting"}},
    {"content": "Body Transformation program: Comprehensive program combining nutrition and training for complete body recomposition. Duration: 16 weeks. Frequency: 5x/week. Difficulty: Intermediate. Suitable for: Body Composition. Features: Meal Plans, Weekly Check-ins.", "metadata": {"category": "programs", "title": "Body Transformation"}},
    {"content": "Yoga & Mobility program: Improve flexibility, balance, and mental wellness through guided yoga sessions. Duration: Ongoing. Frequency: 2x/week. Difficulty: Beginner. Suitable for: Recovery, Stress Relief. Features: Guided Meditation, Flexibility Assessment.", "metadata": {"category": "programs", "title": "Yoga & Mobility"}},
    {"content": "Marcus Chen is Head Trainer. Specializations: Strength Training, Powerlifting. Experience: 12 years. Clients coached: 500+. Certifications: NSCA-CSCS, USAW Level 2.", "metadata": {"category": "trainers", "title": "Marcus Chen"}},
    {"content": "Sarah Williams is HIIT & Cardio Specialist. Specializations: HIIT, Cardio, Weight Loss. Experience: 8 years. Clients coached: 300+. Certifications: ACE-CPT, Precision Nutrition Level 1.", "metadata": {"category": "trainers", "title": "Sarah Williams"}},
    {"content": "James Rodriguez is Olympic Lifting Coach. Specializations: Olympic Weightlifting, Competition Prep. Experience: 15 years. Clients coached: 200+. Certifications: USAW Level 3, IWF Certified.", "metadata": {"category": "trainers", "title": "James Rodriguez"}},
    {"content": "Elena Petrova is Yoga & Mobility Instructor. Specializations: Yoga, Mobility, Rehabilitation. Experience: 10 years. Clients coached: 400+. Certifications: RYT-500, FMS Certified.", "metadata": {"category": "trainers", "title": "Elena Petrova"}},
    {"content": "David Kim is Functional Training Expert. Specializations: Functional Training, Sports Performance. Experience: 7 years. Clients coached: 250+. Certifications: NASM-CES, TRX Certified.", "metadata": {"category": "trainers", "title": "David Kim"}},
    {"content": "Aisha Thompson is Nutrition Coach. Specializations: Nutrition, Body Composition, Meal Planning. Experience: 6 years. Clients coached: 350+. Certifications: RD, ISSN-SNS.", "metadata": {"category": "trainers", "title": "Aisha Thompson"}},
    {"content": "The Essential membership costs $79 per month or $790 per year. It includes unlimited facility access, all cardio and strength equipment, locker rooms, the member app with workout tracking, and 2 guest passes per month. Classes and personal training are not included in the Essential plan.", "metadata": {"category": "membership", "title": "Essential Membership"}},
    {"content": "The Performance membership costs $149 per month or $1,490 per year. It includes everything in Essential plus unlimited group classes of all types, a monthly 30-minute coach check-in, program library access, quarterly InBody scans, 4 guest passes per month, priority class booking, and recovery zone access.", "metadata": {"category": "membership", "title": "Performance Membership"}},
    {"content": "The Elite membership costs $299 per month or $2,990 per year. It includes everything in Performance plus weekly one-on-one coaching sessions, fully individualized programming, nutrition coaching, monthly InBody and movement screen assessments, unlimited guest privileges, 24/7 facility access with keycard, concierge scheduling, and quarterly goal review sessions.", "metadata": {"category": "membership", "title": "Elite Membership"}},
    {"content": "You can freeze your membership for up to 3 months per year at no charge. Personal training sessions can be transferred with 24 hours notice. All tiers include reciprocal access at over 200 partner locations nationwide, and Elite includes a global partner network.", "metadata": {"category": "membership", "title": "Membership FAQ"}},
    {"content": "Membership comparison: The Essential plan does not include group classes, coach check-ins, personalized programs, nutrition coaching, body composition scans, recovery zone access, or 24/7 access. The Performance plan adds group classes, monthly coach check-ins, quarterly body composition scans, and recovery zone access. The Elite plan includes everything plus weekly coaching, monthly scans, personalized programming, nutrition coaching, and 24/7 access. Guest passes: Essential has 2 per month, Performance has 4, and Elite has unlimited.", "metadata": {"category": "membership", "title": "Membership Comparison"}},
    {"content": "State-of-the-art gym facility featuring over 100 pieces of premium equipment, dedicated zones for strength, cardio, and functional training.", "metadata": {"category": "facilities", "title": "Gym Floor"}},
    {"content": "Recovery Zone with cryotherapy chamber, infrared sauna, and compression therapy for optimal muscle recovery.", "metadata": {"category": "facilities", "title": "Recovery Zone"}},
    {"content": "Group Fitness Studio hosting 30+ classes per week including HIIT, Yoga, Spin, and Boxing.", "metadata": {"category": "facilities", "title": "Group Fitness Studio"}},
    {"content": "Olympic Lifting Platform with 6 dedicated platforms, bumper plates, and video analysis equipment.", "metadata": {"category": "facilities", "title": "Weightlifting Platform"}},
    {"content": "Personal Training Suite with private training space, assessment tools, and nutrition consultation room.", "metadata": {"category": "facilities", "title": "PT Suite"}},
    {"content": "Class Schedule: Monday - HIIT 6AM, Yoga 7AM, Spin 12PM, Boxing 6PM. Tuesday - Power Lifting 6AM, Pilates 8AM, HIIT 12PM, Functional 6PM.", "metadata": {"category": "schedule", "title": "Weekly Schedule"}},
    {"content": "Class Schedule: Wednesday - Yoga 6AM, HIIT 7AM, Olympic Lifting 12PM, Yoga 6PM. Thursday - Power Lifting 6AM, Spin 8AM, Boxing 12PM, HIIT 6PM.", "metadata": {"category": "schedule", "title": "Mid-Week Schedule"}},
    {"content": "Class Schedule: Friday - HIIT 6AM, Yoga 7AM, Functional 12PM, Party Class 6PM. Saturday - Power Lifting 8AM, HIIT 9AM, Yoga 10AM. Sunday - Open Gym 10AM-4PM.", "metadata": {"category": "schedule", "title": "Weekend Schedule"}},
    {"content": "Contact: 123 Fitness Street, Downtown, CA 90210. Phone: (555) 123-4567. Email: info@aurafitness.com. Hours: Weekdays 5AM-10PM, Saturday 7AM-8PM, Sunday 8AM-6PM.", "metadata": {"category": "contact", "title": "Contact Information"}},
]


async def ingest():
    await init_db()
    pool = await get_pool()
    async with pool.acquire() as conn:
        await conn.execute("DELETE FROM documents")
        print("Cleared old embeddings.")
    texts = [c["content"] for c in KNOWLEDGE_CHUNKS]
    print(f"Embedding {len(texts)} chunks...")
    embeddings = embed(texts)
    async with pool.acquire() as conn:
        for chunk, emb in zip(KNOWLEDGE_CHUNKS, embeddings):
            import json
            await conn.execute(
                "INSERT INTO documents (content, metadata, embedding) VALUES ($1, $2::jsonb, $3)",
                chunk["content"],
                json.dumps(chunk["metadata"]),
                str(emb),
            )
    print(f"Ingested {len(KNOWLEDGE_CHUNKS)} documents.")


if __name__ == "__main__":
    asyncio.run(ingest())
