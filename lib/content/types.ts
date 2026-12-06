export interface BaseFrontmatter {
  title: string;
  date?: string;
  summary?: string;
  tags?: string[];
  cover?: string;
  featured?: boolean;
  draft?: boolean;
  order?: number;
}

export interface Project extends BaseFrontmatter {
  slug: string;
  link?: string;
  year?: string;
  role?: string;
  body: string;
}

export interface Post extends BaseFrontmatter {
  slug: string;
  body: string;
}

export interface AboutPage {
  title: string;
  subtitle?: string;
  body: string;
}
