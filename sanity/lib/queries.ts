import {defineQuery} from "next-sanity";

/*
 * Localized fields are stored as { ne, en }. Nepali is the default language;
 * English is shown when an editor has written it and falls back to Nepali
 * otherwise. Empty strings / empty rich text count as "not written".
 * Pass `{locale}` as a query param.
 */

const L = (f: string) => `coalesce(select(${f}[$locale] != "" => ${f}[$locale]), ${f}.ne)`;
const IMG = (f: string) =>
    `${f}{"url": asset->url, "alt": ${L("alt")}, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height}`;
/** Image plus a tiny blur placeholder (LQIP): the home hero shows it instantly and derives its overlay tone from it in the browser (lib/colors.ts). */
const IMG_RICH = (f: string) =>
    `${f}{"url": asset->url, "alt": ${L("alt")}, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip}`;
const BODY = `"body": select(count(body[$locale]) > 0 => body[$locale], body.ne)[]{..., _type == "image" => {"url": asset->url, "alt": ${L("alt")}}},
  "bodyLocale": select(count(body[$locale]) > 0 => $locale, "ne")`;

export const siteSettingsQuery = defineQuery(`*[_id == "siteSettings"][0]{
  "title": ${L("title")},
  "description": ${L("description")},
  email, phones, mapUrl, facebookUrl,
  "address": ${L("address")},
  "donationNote": ${L("donationNote")},
  "bank": bank{"bankName": ${L("bankName")}, "branch": ${L("branch")}, "accountName": ${L("accountName")}, accountNumber}
}`);

export const pageQuery = defineQuery(`*[_type == "page" && slug.current == $slug][0]{
  "slug": slug.current,
  "title": ${L("title")},
  "excerpt": ${L("excerpt")},
  "signature": ${L("signature")},
  "mainImage": ${IMG("mainImage")},
  ${BODY},
  _updatedAt
}`);

const POST_SUMMARY = `
  "slug": slug.current,
  postType,
  publishedAt,
  author,
  "title": ${L("title")},
  "excerpt": ${L("excerpt")},
  "mainImage": ${IMG_RICH("mainImage")},
  "attachmentCount": count(attachments)`;

export const postListQuery = defineQuery(`*[_type == "post" && (!defined($postType) || postType == $postType)] | order(publishedAt desc) [0...$limit]{${POST_SUMMARY}}`);

export const postQuery = defineQuery(`*[_type == "post" && postType == $postType && slug.current == $slug][0]{
  ${POST_SUMMARY},
  "seoDescription": coalesce(seoDescription[$locale], seoDescription.ne, excerpt[$locale], excerpt.ne),
  ${BODY},
  "attachments": attachments[]{"title": ${L("title")}, "url": file.asset->url, "mimeType": file.asset->mimeType},
  _updatedAt
}`);

/*
 * People, committees and posts come from the Banshabali API (lib/banshabali.ts).
 * Sanity only holds the website's settings for them and per-person extras.
 */

/** Site settings → Committees & members. */
export const peopleSettingsQuery = defineQuery(`*[_id == "siteSettings"][0].people{featuredCommittee, homeCount, membersPost, foundersPost}`);

/** Website extras per Banshabali person id. */
export const profileExtrasQuery = defineQuery(`*[_type == "personProfile" && defined(person.id)]{
  "personId": person.id,
  nameEn,
  "bio": ${L("bio")},
  phone,
  email
}`);

export const publicationsQuery = defineQuery(`*[_type == "publication"] | order(publishedAt desc, _createdAt desc){
  "slug": slug.current,
  category,
  "title": ${L("title")},
  "description": ${L("description")},
  "edition": ${L("edition")},
  publishedAt,
  "cover": ${IMG("cover")},
  "fileUrl": file.asset->url,
  "mimeType": file.asset->mimeType
}`);

/** Downloadable Banshawali editions, newest first. Hidden ones ("available" off) are left out. */
export const banshawaliVersionsQuery = defineQuery(`*[_type == "banshawaliVersion" && available != false && defined(file.asset)] | order(publishedAt desc, _createdAt desc){
  "id": _id,
  "title": ${L("title")},
  "description": ${L("description")},
  publishedAt,
  "fileUrl": file.asset->url,
  "size": file.asset->size
}`);

const ALBUM_SUMMARY = `
  "slug": slug.current,
  "title": ${L("title")},
  date,
  "cover": coalesce(${IMG("cover")}, ${IMG("images[0]")}),
  "photoCount": count(images)`;

export const albumsQuery = defineQuery(`*[_type == "album"] | order(date desc, _createdAt desc){${ALBUM_SUMMARY}}`);

export const albumQuery = defineQuery(`*[_type == "album" && slug.current == $slug][0]{
  ${ALBUM_SUMMARY},
  "description": ${L("description")},
  "images": images[]{"url": asset->url, "alt": ${L("alt")}, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height}
}`);


/** Slugs for the sitemap and static params. */
export const slugsQuery = defineQuery(`{
  "posts": *[_type == "post" && defined(slug.current)]{postType, "slug": slug.current, _updatedAt},
  "albums": *[_type == "album" && defined(slug.current)]{"slug": slug.current, _updatedAt}
}`);
