"""Import the kaflesamaj.com people, committees and posts into Banshabali.

Runs inside a Banshabali web container (Django shell), so the rows go through the
same models and validation (``full_clean``) as the पद थप्नुहोस् form:

    npm run banshabali:import            # local dev container (banshabali_web-web-1)
    CONTAINER=<prod web container> npm run banshabali:import
    MODE=undo npm run banshabali:import  # remove everything this script created

What it creates (all in the instance's own cast, CURRENT_CAST_ID):

  • one Person per entry in content/seed/people.json, WITHOUT a photo (photos
    need a voucher). They are drafts (is_draft=True): kept out of the family tree,
    listed under the draft list for the manual work of linking each one to the
    real person in the tree. Each carries the marker ``kaflesamaj-import:<seed id>``
    in search_keywords, which is how this script finds them again;
  • the committees in content/seed/committees.json;
  • the post catalogue (अध्यक्ष … सदस्य, plus आजीवन सदस्य and संस्थापक, which
    have no committee);
  • one Assignment per committee seat, life membership and founder flag. The
    old site recorded no tenure, so they have no dates (= current while the
    holder is alive), except the old "निवर्तमान अध्यक्ष": there is no such post
    any more, so that seat becomes अध्यक्ष ending 2079-12-30, handed over
    (successor) to the अध्यक्ष who starts in 2080.

Safe to run again: people, committees and posts are found by marker / slug and
updated; an assignment that already exists is left exactly as it is, so order
set by dragging, handovers and hidden flags made in Banshabali survive. ``MODE=undo`` deletes the imported people (and with them their
assignments), then any imported committee or post nobody else uses.
"""
import json
import os

from django.conf import settings
from django.db import transaction

from apps.Person.models import Person
from apps.Position.models import Assignment, Committee, Post

SEED_DIR = os.environ.get('SEED_DIR', '/tmp/kaflesamaj-seed')
MODE = os.environ.get('MODE', 'import')
MARKER = 'kaflesamaj-import:'
CAST_ID = settings.CURRENT_CAST_ID

# slug: (title, title_en, rank, is_leadership, max_holders)
POSTS = {
    'founder': ('संस्थापक', 'Founder', 5, False, None),
    'president': ('अध्यक्ष', 'President', 10, True, 1),
    'vice-president': ('उपाध्यक्ष', 'Vice-president', 30, False, None),
    'woman-vice-president': ('महिला उपाध्यक्ष', 'Woman Vice-president', 35, False, 1),
    'general-secretary': ('महासचिव', 'General Secretary', 40, True, 1),
    'secretary': ('सचिव', 'Secretary', 50, False, None),
    # The old central committee lists two कोषाध्यक्ष, so no seat limit here.
    'treasurer': ('कोषाध्यक्ष', 'Treasurer', 60, False, None),
    'member': ('सदस्य', 'Member', 900, False, None),
    'life-member': ('आजीवन सदस्य', 'Life Member', 950, False, None),
}
ROLE_TO_POST = {
    'अध्यक्ष': 'president', 'निवर्तमान अध्यक्ष': 'president', 'उपाध्यक्ष': 'vice-president',
    'म.उपाध्यक्ष': 'woman-vice-president', 'महासचिव': 'general-secretary', 'सचिव': 'secretary',
    'कोषाध्यक्ष': 'treasurer', 'सदस्य': 'member',
}
# Tenure for roles whose meaning is a period: (start BS, end BS). See the docstring.
ROLE_TENURE = {'अध्यक्ष': ('2080', None), 'निवर्तमान अध्यक्ष': (None, '2079-12-30')}

LEVEL_ORDER = {'central': 10, 'provincial': 20, 'district': 30, 'local': 40}

# First names that are women's; the old site recorded no gender.
WOMEN = {'ज्ञानकुमारी', 'लक्ष्मी', 'दुर्गादेवि', 'ज्ञान'}
# The old site has this one name in Latin script only.
NAME_FIXES = {'dilliram-kaphle': 'डिल्लिराम काफ्ले'}


def clean_text(text):
    """The old site typed ो / ौ as ा + े / ै; store the proper characters."""
    return ' '.join((text or '').replace('ाे', 'ो').replace('ाै', 'ौ').split())


def split_name(full):
    parts = clean_text(full).split()
    first, last = parts[0], parts[-1]
    middle = ' '.join(parts[1:-1])
    return first, middle, last


def read(name):
    with open(os.path.join(SEED_DIR, f'{name}.json'), encoding='utf-8') as f:
        return json.load(f)


def imported_people():
    return Person.objects.filter(cast_id=CAST_ID, search_keywords__startswith=MARKER)


def upsert_person(seed):
    marker = f'{MARKER}{seed["id"]}'
    person = Person.objects.filter(cast_id=CAST_ID, search_keywords=marker).first()
    created = person is None
    if created:
        person = Person(cast_id=CAST_ID, is_draft=True, is_verified=False)

    first, middle, last = split_name(NAME_FIXES.get(seed['id'], seed['name']['ne']))
    person.set_current_language('ne')
    person.first_name, person.middle_name, person.last_name = first, middle, last
    person.gender = 'F' if first in WOMEN else 'M'
    person.search_keywords = marker
    phone = (seed.get('phone') or '').strip()
    if phone and len(phone) <= 10:
        person.phone_number = phone

    notes = ['kaflesamaj.com बाट आयात गरिएको प्रोफाइल । वंशवृक्षको सही व्यक्तिसँग जोड्न बाँकी ।']
    if seed.get('name', {}).get('en'):
        notes.append(f'English name: {seed["name"]["en"]}')
    if seed.get('address', {}).get('ne'):
        notes.append(f'ठेगाना: {clean_text(seed["address"]["ne"])}')
    if seed['id'] in NAME_FIXES:
        notes.append(f'पुरानो साइटमा नाम "{seed["name"]["ne"]}" मात्र थियो; नेपाली हिज्जे जाँच्नुहोस् ।')
    if seed.get('legacyUrl'):
        notes.append(f'स्रोत: {seed["legacyUrl"]}')
    person.remarks = '\n'.join(notes)
    person.save()
    return person, created


def upsert(model, slug, **fields):
    obj = model.objects.filter(cast_id=CAST_ID, slug=slug).first() or model(cast_id=CAST_ID, slug=slug)
    for name, value in fields.items():
        setattr(obj, name, value)
    obj.full_clean()
    obj.save()
    return obj


def assign(person, post, committee=None, order=100, start=None, end=None):
    """Create the row if missing. An existing row is never touched: its order,
    dates, handover and public flag are Banshabali's to manage."""
    row = Assignment.objects.filter(person=person, post=post, committee=committee).first()
    if row:
        return row, False
    row = Assignment(person=person, post=post, committee=committee, order=order,
                     start_date_bs=start, end_date_bs=end, is_public=True)
    row.full_clean(exclude=['created_by', 'successor'])
    row.save()
    return row, True


@transaction.atomic
def run_import():
    people, committees = read('people'), read('committees')

    posts = {slug: upsert(Post, slug, title=t, title_en=en, rank=rank, is_leadership=lead, max_holders=limit)
             for slug, (t, en, rank, lead, limit) in POSTS.items()}

    by_seed, new_people = {}, 0
    for seed in people:
        by_seed[seed['id']], created = upsert_person(seed)
        new_people += created

    new_rows = 0
    for seed in people:
        person = by_seed[seed['id']]
        if seed.get('membershipType') == 'lifetime':
            new_rows += assign(person, posts['life-member'], order=seed.get('order', 100))[1]
        if seed.get('founder'):
            new_rows += assign(person, posts['founder'], order=seed.get('order', 100))[1]

    for c in committees:
        committee = upsert(Committee, c['slug'], title=clean_text(c['title']['ne']),
                           title_en=c['title'].get('en', ''), level=c['level'],
                           area=clean_text((c.get('area') or {}).get('ne', '')),
                           area_en=(c.get('area') or {}).get('en', ''),
                           order=LEVEL_ORDER.get(c['level'], 100), is_active=True)
        ended, successor = [], None
        for i, m in enumerate(c['members']):
            role = clean_text((m.get('role') or {}).get('ne', '')) or 'सदस्य'
            start, end = ROLE_TENURE.get(role, (None, None))
            row, created = assign(by_seed[m['person']], posts[ROLE_TO_POST[role]], committee,
                                  order=(i + 1) * 10, start=start, end=end)
            new_rows += created
            if created and role == 'निवर्तमान अध्यक्ष':
                ended.append(row)
            elif role == 'अध्यक्ष':
                successor = row
        # The handover the old site implied: past अध्यक्ष → the current one.
        for row in ended:
            if successor and row.successor_id is None:
                row.successor = successor
                row.save(update_fields=['successor'])

    print(f'cast {CAST_ID}: {len(posts)} posts, {len(committees)} committees, '
          f'{len(by_seed)} people ({new_people} new), {new_rows} new assignments')


@transaction.atomic
def run_undo():
    people = list(imported_people())
    rows = Assignment.objects.filter(person__in=people).count()
    for person in people:
        person.delete()
    committees = read('committees')
    gone = []
    for model, slugs in ((Committee, [c['slug'] for c in committees]), (Post, list(POSTS))):
        for obj in model.objects.filter(cast_id=CAST_ID, slug__in=slugs):
            if not obj.assignments.exists():
                obj.delete()
                gone.append(obj.slug)
    print(f'cast {CAST_ID}: removed {len(people)} people, {rows} assignments, catalogue: {", ".join(gone) or "none"}')


run_undo() if MODE == 'undo' else run_import()
