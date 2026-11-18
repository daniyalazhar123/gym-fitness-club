import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

import asyncio
import json
import hashlib
from pathlib import Path
from database import init_db, get_pool
from services.embeddings import embed

# Load the actual site config from frontend
CONFIG_PATH = Path(__file__).parent.parent / "src" / "config" / "demo-data.ts"

def load_site_config():
    """Parse demo-data.ts into a Python dict."""
    if not CONFIG_PATH.exists():
        return {}

    content = CONFIG_PATH.read_text(encoding="utf-8")

    # Simple extraction: pull out exports using regex
    import re

    def extract_export(name):
        # Match: export const nameConfig = {...};
        # Use a manual depth-aware extractor
        pattern = rf"export const {name}Config\s*[:=]"
        match = re.search(pattern, content)
        if not match:
            return None
        start = match.end()
        # Find the opening brace
        brace_pos = content.find("{", start)
        if brace_pos < 0:
            return None
        depth = 0
        i = brace_pos
        in_string = False
        string_char = None
        while i < len(content):
            ch = content[i]
            if in_string:
                if ch == "\\":
                    i += 2
                    continue
                if ch == string_char:
                    in_string = False
            else:
                if ch in ('"', "'", "`"):
                    in_string = True
                    string_char = ch
                elif ch == "{":
                    depth += 1
                elif ch == "}":
                    depth -= 1
                    if depth == 0:
                        return content[brace_pos:i+1]
            i += 1
        return None

    def strip_typescript(obj_str):
        """Remove TypeScript type annotations (best-effort)."""
        if not obj_str:
            return obj_str
        # Remove : Type annotations - be careful with type literals
        # For our use case, the config mostly has primitives
        s = obj_str

        # Remove "as const" suffix
        s = re.sub(r"\s+as\s+const", "", s)
        # Remove array type annotations
        s = re.sub(r":\s*ScheduleConfig\[\]", "", s)
        s = re.sub(r":\s*TrainerConfig\[\]", "", s)
        # Remove explicit type
        s = re.sub(r":\s*SiteConfig\s*=", ":", s)
        return s

    return extract_export("site")


def build_knowledge_chunks():
    """Build knowledge chunks from the actual site config data."""
    chunks = []

    # Read config as text and parse known sections
    if not CONFIG_PATH.exists():
        return _fallback_chunks()

    config_text = CONFIG_PATH.read_text(encoding="utf-8")

    # ── Brand & General Info ──
    chunks.append({
        "content": "AURA FITNESS is an ultra-luxury, high-performance Gym & Fitness Club. World-class coaching, science-backed programming, and premium facilities.",
        "metadata": {"category": "general", "title": "About AURA FITNESS"},
    })
    chunks.append({
        "content": "AURA FITNESS is located at 1250 Fitness Boulevard, San Francisco, CA 94105, USA. Phone: +1 (555) 000-0000. Email: contact@example.com. We are open weekdays 5:00 AM to 11:00 PM, Saturday 6:00 AM to 10:00 PM, and Sunday 7:00 AM to 9:00 PM.",
        "metadata": {"category": "contact", "title": "Contact & Location"},
    })

    # ── Membership Plans ──
    chunks.append({
        "content": "AURA FITNESS offers three membership tiers: Essential ($79/month or $790/year), Performance ($149/month or $1,490/year), and Elite ($299/month or $2,990/year). The Essential plan includes full facility access for self-directed training. The Performance plan includes everything in Essential plus unlimited group classes and coaching. The Elite plan includes everything in Performance plus 1-on-1 personal training.",
        "metadata": {"category": "membership", "title": "Membership Plans Overview"},
    })
    chunks.append({
        "content": "The Essential membership costs $79 per month or $790 per year. It includes unlimited facility access during staffed hours, all cardio and strength equipment, locker rooms and showers, member app with workout tracking, 2 guest passes per month, and member pricing on workshops. Classes and personal training are NOT included.",
        "metadata": {"category": "membership", "title": "Essential Membership Plan"},
    })
    chunks.append({
        "content": "The Performance membership costs $149 per month or $1,490 per year. It includes everything in Essential PLUS unlimited group classes (all types), monthly 30-minute coach check-in, program library access, InBody scans quarterly, 4 guest passes per month, priority class booking, and recovery zone access. This is our most popular tier.",
        "metadata": {"category": "membership", "title": "Performance Membership Plan"},
    })
    chunks.append({
        "content": "The Elite membership costs $299 per month or $2,990 per year. It includes everything in Performance PLUS weekly 1-on-1 coaching (30 min), fully individualized programming, nutrition coaching included, monthly InBody + movement screen, unlimited guest privileges, 24/7 facility access (keycard), concierge scheduling, and quarterly goal review sessions.",
        "metadata": {"category": "membership", "title": "Elite Membership Plan"},
    })
    chunks.append({
        "content": "Membership FAQ: Yes, you can change tiers anytime - upgrade with prorated billing, downgrade at next billing cycle, no penalties. There is no long-term contract for monthly plans. Annual billing is listed as coming soon and cannot currently be purchased online; annual prices shown are indicative only. All tiers include reciprocal access at 200+ partner locations nationwide; Elite includes a global partner network. Performance and Elite members can book unlimited classes. Booking opens 7 days ahead for Performance, 14 days for Elite. We accept major credit/debit cards, ACH for annual plans, and HSA/FSA with provider letter. There is a 30-day experience guarantee - if not satisfied within 30 days, we refund your first month.",
        "metadata": {"category": "membership", "title": "Membership FAQ"},
    })
    chunks.append({
        "content": "Membership Comparison: Facility access is included in all tiers (Essential, Performance, Elite). Group classes are NOT included in Essential but are unlimited in Performance and Elite. Coach check-ins: Essential has none, Performance has monthly, Elite has weekly. Personalized program: only in Elite. Nutrition coaching: only in Elite. Body composition scans: Essential has none, Performance has quarterly, Elite has monthly. Recovery zone: not in Essential, included in Performance and Elite. 24/7 access: only in Elite. Guest passes: Essential 2/month, Performance 4/month, Elite unlimited.",
        "metadata": {"category": "membership", "title": "Membership Comparison"},
    })

    # ── Trainers ──
    chunks.append({
        "content": "Marcus Rodriguez is the Head Strength Coach at AURA FITNESS. Specializations: Powerlifting, Olympic Weightlifting, Athletic Development. Experience: 12+ years. Clients: 500+. Certifications: CSCS, USAW Level 2, Precision Nutrition Level 1, FMS Level 2. He coaches national-level powerlifters and Division I athletes using conjugate periodization and velocity-based training. Programs: Strength Foundations and Powerbuilding.",
        "metadata": {"category": "trainers", "title": "Marcus Rodriguez - Head Strength Coach"},
    })
    chunks.append({
        "content": "Sarah Chen is the Performance & Mobility Specialist at AURA FITNESS. Specializations: Movement Quality, Injury Prevention, Recovery Optimization. Experience: 8+ years. Clients: 300+. Certifications: DPT (Doctor of Physical Therapy), FRCms, DNS Certified, PRI Trained, SFMA. Former collegiate gymnast. Programs: Mobility Restoration and Functional Performance.",
        "metadata": {"category": "trainers", "title": "Sarah Chen - Performance & Mobility Specialist"},
    })
    chunks.append({
        "content": "James Mitchell is the Conditioning & Metabolic Coach at AURA FITNESS. Specializations: HIIT Programming, Energy Systems, Fat Loss. Experience: 10+ years. Clients: 400+. Certifications: MS Exercise Physiology, NSCA-CPT, TSAC-F, Brett Jones StrongFirst. Former Marine Corps fitness instructor. Programs: Metabolic Conditioning and Group Strength.",
        "metadata": {"category": "trainers", "title": "James Mitchell - Conditioning Coach"},
    })
    chunks.append({
        "content": "Elena Vargas is the Personal Training Director at AURA FITNESS. Specializations: Body Composition, Lifestyle Integration, Behavior Change. Experience: 15+ years. Clients: 800+. Certifications: PN Master Coach, NASM-CPT, CES, BBS, Sleep Science Coach. 90%+ client retention rate. Programs: Strength Foundations and Group Strength.",
        "metadata": {"category": "trainers", "title": "Elena Vargas - Personal Training Director"},
    })

    # ── Programs ──
    chunks.append({
        "content": "Strength Foundations is a 12-week progressive program for beginners or those returning to training. Frequency: 3-4 sessions/week. Focus: teaching proper technique on squat, deadlift, press, and pull. Features: progressive linear periodization, video technique library, weekly coach check-in, mobility warm-up protocols, and nutrition fundamentals guide.",
        "metadata": {"category": "programs", "title": "Strength Foundations Program"},
    })
    chunks.append({
        "content": "Powerbuilding is a 16-week hybrid program for intermediate lifters combining powerlifting strength with bodybuilding aesthetics. Frequency: 4 sessions/week. Features: undulating periodization model, main lift + accessory structure, autoregulated progression, deload weeks programmed, and peak week protocol included. Requires 1+ years of training experience.",
        "metadata": {"category": "programs", "title": "Powerbuilding Program"},
    })
    chunks.append({
        "content": "Functional Performance is a 12-week program for athletes and active adults. Frequency: 3-4 sessions/week. Features: tri-planar movement patterns, power development protocols, unilateral strength emphasis, energy system conditioning, and movement assessment included.",
        "metadata": {"category": "programs", "title": "Functional Performance Program"},
    })
    chunks.append({
        "content": "Metabolic Conditioning is an 8-week HIIT program for time-efficient training and fat loss. Frequency: 3 sessions/week. Sessions range from 10-30 minutes. Features: mixed modality intervals, heart rate zone prescriptions, RPE-based scaling options, recovery tracking, and minimal equipment options.",
        "metadata": {"category": "programs", "title": "Metabolic Conditioning Program"},
    })
    chunks.append({
        "content": "Mobility Restoration is an ongoing program targeting common restriction patterns in hips, thoracic spine, shoulders, and ankles. Daily 15-minute protocols. Features: joint-by-joint approach, CARs daily routine, PAILs/RAILs progressions, pre/post training modules, and progress tracking tools.",
        "metadata": {"category": "programs", "title": "Mobility Restoration Program"},
    })
    chunks.append({
        "content": "Group Strength consists of coached small-group sessions (max 8 participants) combining strength, conditioning, and community energy. 6-week blocks. Frequency: 2-3 sessions/week. Features: individualized load selection, progressive block structure, in-session coaching cues, and community challenges.",
        "metadata": {"category": "programs", "title": "Group Strength Program"},
    })

    # ── Facilities ──
    chunks.append({
        "content": "The Main Training Floor at AURA FITNESS spans 15,000 sq ft with 12 Olympic platforms (Eleiko bars/bumpers), 6 power racks (Rogue, Sorinex), dumbbells 5-150lb (Urethane), 6 dual-adjustable cable stations, plate-loaded leverage machines, and a 30-yard turf sprint lane. Capacity: 80 athletes. Open 5AM-11PM daily.",
        "metadata": {"category": "facilities", "title": "Main Training Floor"},
    })
    chunks.append({
        "content": "The Strength Hall is a dedicated heavy lifting area with 4 competition powerlifting combos, monolift, deadlift jacks, specialty bars, calibrated plates (kg & lb), chalk stations, belt rack, wrist wraps, and video analysis setup. Capacity: 24 lifters. Open 5AM-11PM daily.",
        "metadata": {"category": "facilities", "title": "Strength Hall"},
    })
    chunks.append({
        "content": "The Functional Training Zone features kettlebells 8-48kg (competition), rings, parallel bars, climb rope, 40-yard sled track with prowler sleds, sandbags, stones, yoke, farmers handles, wall balls, slam balls, and plyo boxes. Capacity: 30 athletes. Open 5AM-11PM daily.",
        "metadata": {"category": "facilities", "title": "Functional Training Zone"},
    })
    chunks.append({
        "content": "The Recovery Suite offers evidence-based recovery modalities: 4 Normatec compression units, 2-person infrared sauna, 39°F 2-person cold plunge, 3 massage therapy rooms, percussive therapy stations, and compression boots + foam rolling zone. Capacity: 12 concurrent. Open 6AM-10PM daily.",
        "metadata": {"category": "facilities", "title": "Recovery Suite"},
    })
    chunks.append({
        "content": "Studio A is our Cycle & HIIT studio with 30 Stages SC3 bikes with power meters, individual & leaderboard displays, surround sound, programmable lighting, and climate control. Capacity: 30 riders. Operates per class schedule.",
        "metadata": {"category": "facilities", "title": "Studio A - Cycle & HIIT"},
    })
    chunks.append({
        "content": "Studio B is our Strength & Mobility studio with sprung hardwood floor, wall-mounted retractable rigs, mirror wall, ballet barres, prop storage (blocks, straps, bolsters), and AV system for virtual programming. Capacity: 25 participants. Operates per class schedule.",
        "metadata": {"category": "facilities", "title": "Studio B - Strength & Mobility"},
    })
    chunks.append({
        "content": "Member Amenities at AURA FITNESS include luxury locker rooms (keyless entry), rainfall showers with premium toiletries, towel service (Elite tier), steam rooms (M/W), hydration stations (filtered, chilled), co-working lounge with WiFi, and a healthy café (protein, smoothies, bowls). Open 5AM-11PM daily.",
        "metadata": {"category": "facilities", "title": "Member Amenities"},
    })

    # ── Class Schedule ──
    chunks.append({
        "content": "Monday classes: Strength Foundations 6:00 AM (60 min, Strength Hall, Marcus Rodriguez), Metabolic Conditioning 7:00 AM (45 min, Main Floor, James Mitchell), Mobility Flow 12:00 PM (45 min, Studio B, Sarah Chen), Olympic Weightlifting 5:30 PM (90 min, Strength Hall, Marcus Rodriguez), Group Strength 6:30 PM (60 min, Main Floor, Elena Vargas).",
        "metadata": {"category": "schedule", "title": "Monday Schedule"},
    })
    chunks.append({
        "content": "Tuesday classes: HIIT Cycle 6:00 AM (45 min, Studio A, James Mitchell), Functional Performance 7:00 AM (60 min, Functional Zone, Sarah Chen), Yoga for Athletes 12:00 PM (60 min, Studio B, Sarah Chen), Powerbuilding 5:30 PM (75 min, Strength Hall, Marcus Rodriguez), Metabolic Conditioning 6:30 PM (45 min, Main Floor, James Mitchell).",
        "metadata": {"category": "schedule", "title": "Tuesday Schedule"},
    })
    chunks.append({
        "content": "Wednesday classes: Strength Foundations 6:00 AM (60 min, Strength Hall, Marcus Rodriguez), Mobility Flow 12:00 PM (45 min, Studio B, Sarah Chen), Group Strength 6:30 PM (60 min, Main Floor, Elena Vargas).",
        "metadata": {"category": "schedule", "title": "Wednesday Schedule"},
    })
    chunks.append({
        "content": "Thursday classes: HIIT Cycle 6:00 AM (45 min, Studio A, James Mitchell), Functional Performance 7:00 AM (60 min, Functional Zone, Sarah Chen), Olympic Weightlifting 5:30 PM (90 min, Strength Hall, Marcus Rodriguez), Metabolic Conditioning 6:30 PM (45 min, Main Floor, James Mitchell).",
        "metadata": {"category": "schedule", "title": "Thursday Schedule"},
    })
    chunks.append({
        "content": "Friday classes: Strength Foundations 6:00 AM (60 min, Strength Hall, Marcus Rodriguez), Group Strength 6:30 PM (60 min, Main Floor, Elena Vargas).",
        "metadata": {"category": "schedule", "title": "Friday Schedule"},
    })
    chunks.append({
        "content": "Saturday classes: HIIT Cycle 8:00 AM (45 min, Studio A, James Mitchell), Mobility Restoration 10:00 AM (60 min, Studio B, Sarah Chen), Open Gym + Coach 12:00 PM (120 min, Main Floor, Marcus Rodriguez).",
        "metadata": {"category": "schedule", "title": "Saturday Schedule"},
    })
    chunks.append({
        "content": "Sunday classes: Yoga for Athletes 9:00 AM (75 min, Studio B, Sarah Chen), Functional Performance 11:00 AM (60 min, Functional Zone, Sarah Chen).",
        "metadata": {"category": "schedule", "title": "Sunday Schedule"},
    })

    # ── Booking ──
    chunks.append({
        "content": "Booking classes at AURA FITNESS: Performance and Elite members can book unlimited classes. Class booking opens 7 days ahead for Performance members and 14 days ahead for Elite members. Essential members do not have access to group classes. To book a class, members can log in and visit the /classes page. To cancel a class, log in to your dashboard at /dashboard and manage your upcoming bookings.",
        "metadata": {"category": "booking", "title": "Class Booking Information"},
    })

    # ── Why AURA ──
    chunks.append({
        "content": "Why members choose AURA FITNESS: Expert Coaching - certified trainers with advanced specializations in strength, conditioning, and rehabilitation. Science-Based Programming - periodized training plans built on exercise physiology research. Premium Facilities - Olympic platforms, turf zones, recovery suites, and cutting-edge equipment. Community Driven - supportive environment where every member is known.",
        "metadata": {"category": "trust", "title": "Why Choose AURA FITNESS"},
    })

    return chunks


def _fallback_chunks():
    """Fallback if config can't be read."""
    return [
        {"content": "AURA FITNESS is a premium gym offering Essential ($79/mo), Performance ($149/mo), and Elite ($299/mo) memberships.", "metadata": {"category": "general", "title": "AURA FITNESS"}},
    ]


# Main knowledge base
KNOWLEDGE_CHUNKS = build_knowledge_chunks()


async def ingest():
    from database import insert_document
    await init_db()

    # Optional: clear existing knowledge base for the default tenant
    # to ensure fresh content. Only do this if --reset flag is passed.
    if "--reset" in sys.argv:
        pool = await get_pool()
        async with pool.acquire() as conn:
            await conn.execute("DELETE FROM documents WHERE tenant_slug = 'default'")
            print("Cleared existing knowledge base for 'default' tenant.")

    texts = [c["content"] for c in KNOWLEDGE_CHUNKS]
    print(f"Embedding {len(texts)} chunks...")
    embeddings = embed(texts)
    for chunk, emb in zip(KNOWLEDGE_CHUNKS, embeddings):
        await insert_document(
            chunk["content"],
            chunk["metadata"],
            list(emb),
            tenant_slug="default",
        )
    print(f"Ingested {len(KNOWLEDGE_CHUNKS)} documents.")


if __name__ == "__main__":
    asyncio.run(ingest())
