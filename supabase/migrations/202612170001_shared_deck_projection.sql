drop policy if exists "anyone reads shared decks" on public.decks;
revoke select on public.decks from anon;

create or replace function public.get_shared_deck(deck_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', id, 'title', title, 'subject', subject, 'notes', notes,
    'cards', cards, 'timer_seconds', timer_seconds,
    'show_answer_labels', show_answer_labels, 'is_public', is_public,
    'source_owner_username', source_owner_username,
    'source_owner_display_name', source_owner_display_name,
    'source_owner_avatar_key', source_owner_avatar_key,
    'owner_profile', (select jsonb_build_object('username', p.username, 'display_name', p.display_name, 'avatar_key', p.avatar_key)
                      from public.profiles p where p.id = decks.user_id)
  ) from public.decks where id = deck_id and is_public = true;
$$;
revoke all on function public.get_shared_deck(uuid) from public;
grant execute on function public.get_shared_deck(uuid) to anon, authenticated;
