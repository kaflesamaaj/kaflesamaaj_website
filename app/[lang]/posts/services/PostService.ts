export const postCategories = [
    'history',
    'article',
    'investigation',
    'publications'
] as const;

export const postDocumentTypes = [
    'pdf', 'image', 'word'
] as const;

export const postTypes = [
    'notice', 'post'
] as const;

export type  PostCategory = (typeof postCategories)[number]
export type PostDocumentType = (typeof postDocumentTypes)[number]
export type PostType = (typeof postTypes)[number]

interface PostDocument {
    url: string;
    type: PostDocumentType;
}

interface Post {
    title: string;
    description?: string;
    type: PostType;
    category: PostCategory;
    image?: string;
    thumbnail?: string;
    files?: PostDocument[];
    body?: string;
}

type FetchType = PostType;

export class PostService {
    static fetchPostList(type: 'notice' | 'post' | 'all' = 'all'): Post[] | null {
        //     TODO :: Fetch List of Post With Pagination
        return null;
    }

    static fetchPost(slug: string,): Post | null {
        //     TODO :: Fetch List of Post With Pagination
        return null;
    }
}