-- Allow moderators to hide reported community prompts from Agenda Queue.

alter table public.community_prompts
  add column if not exists is_hidden boolean not null default false;

create index if not exists community_prompts_hidden_idx
  on public.community_prompts (primary_id, is_hidden, upvote_count desc);

comment on column public.community_prompts.is_hidden is
  'When true, Agenda Queue loaders omit this prompt. Set by moderation hide actions.';
