import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, GitFork, Search, Star } from 'lucide-react';
import { OWNER_INFO } from '../data/portfolio';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from '../lib/liquidGlass';

interface GitHubUser {
  login: string;
  name: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
}

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
}

export const GitHubShowcase: React.FC = () => {
  const [profile, setProfile] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'updated' | 'stars'>('updated');
  const [query, setQuery] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    const username = OWNER_INFO.githubUsername;

    const loadGitHub = async () => {
      setLoading(true);
      setError(null);
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(username)}`),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`
          ),
        ]);

        if (!userRes.ok) {
          throw new Error('Unable to sync live GitHub profile right now.');
        }

        const userData: GitHubUser = await userRes.json();
        const repoData: GitHubRepo[] = reposRes.ok ? await reposRes.json() : [];

        if (!cancelled) {
          setProfile(userData);
          setRepos(Array.isArray(repoData) ? repoData : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to fetch GitHub repositories.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadGitHub();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleRepos = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = repos.filter((repo) => {
      if (!q) return true;
      return (
        repo.name.toLowerCase().includes(q) ||
        (repo.description || '').toLowerCase().includes(q) ||
        (repo.language || '').toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'stars') {
        return b.stargazers_count - a.stargazers_count;
      }
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }, [repos, query, sortBy]);

  return (
    <div className="mt-16 pt-16 border-t border-white/15 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F0]">
            Live GitHub Archive
          </h3>
          <p className="text-sm text-zinc-200/85">
            Synced directly from{' '}
            <a
              href={OWNER_INFO.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F2B705] hover:underline"
            >
              github.com/{OWNER_INFO.githubUsername}
            </a>{' '}
            with real-time repository metadata, languages, and source links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-zinc-200/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter repositories..."
              aria-label="Filter GitHub repositories"
              className="pl-9 pr-4 py-2 text-xs text-[#F4F4F0] placeholder:text-zinc-300/65 liquid-glass-input rounded-full focus:outline-none focus:border-white/45"
            />
          </div>

          <div
            onPointerMove={handleLiquidGlassPointerMove}
            onPointerLeave={handleLiquidGlassPointerLeave}
            className="inline-flex items-center gap-1 p-1 rounded-full liquid-glass-control"
          >
            <button
              type="button"
              onClick={() => setSortBy('updated')}
              className={`relative z-10 px-3.5 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                sortBy === 'updated'
                  ? 'liquid-glass-cta'
                  : 'text-zinc-200 hover:text-white'
              }`}
            >
              Recent
            </button>
            <button
              type="button"
              onClick={() => setSortBy('stars')}
              className={`relative z-10 px-3.5 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                sortBy === 'stars'
                  ? 'liquid-glass-cta'
                  : 'text-zinc-200 hover:text-white'
              }`}
            >
              Most Starred
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="py-8 text-sm text-zinc-200/80">
          Loading repositories from @{OWNER_INFO.githubUsername}...
        </div>
      )}

      {error && !loading && (
        <div
          onPointerMove={handleLiquidGlassPointerMove}
          onPointerLeave={handleLiquidGlassPointerLeave}
          className="rounded-3xl liquid-glass-panel p-6 text-sm text-zinc-100 flex items-center justify-between gap-4"
        >
          <span>{error}</span>
          <a
            href={OWNER_INFO.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F2B705] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Open GitHub</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      )}

      {profile && !loading && !error && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/15 text-xs text-zinc-200/80 tabular-nums">
            <div className="flex items-center gap-2">
              <span className="font-medium text-[#F4F4F0]">
                {profile.name || profile.login}
              </span>
              <span aria-hidden="true">·</span>
              <span>@{profile.login}</span>
            </div>
            <div>
              {profile.public_repos} public repositories · {profile.followers}{' '}
              followers
            </div>
          </div>

          {visibleRepos.length === 0 ? (
            <div className="py-6 text-sm text-zinc-200/80">
              No repositories match your filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleRepos.map((repo) => (
                <a
                  key={repo.id}
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerMove={handleLiquidGlassPointerMove}
                  onPointerLeave={handleLiquidGlassPointerLeave}
                  className="group flex flex-col justify-between gap-4 rounded-3xl liquid-glass-card p-6 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#F2B705]"
                >
                  <div className="relative z-10 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-display text-base font-semibold tracking-tight text-[#F4F4F0] group-hover:text-white transition-colors break-words">
                        {repo.name}
                      </h4>
                      <ExternalLink
                        className="w-4 h-4 shrink-0 text-zinc-200/75 group-hover:text-[#F2B705] transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-zinc-200/85 line-clamp-2">
                      {repo.description ||
                        'Repository source code and project files.'}
                    </p>
                  </div>

                  <div className="relative z-10 pt-3 border-t border-white/15 flex flex-wrap items-center gap-3 text-xs text-zinc-200/80 tabular-nums">
                    {repo.language && (
                      <>
                        <span className="text-white/95">{repo.language}</span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Star
                        className="w-3.5 h-3.5 text-[#F2B705]"
                        aria-hidden="true"
                      />
                      {repo.stargazers_count}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="w-3.5 h-3.5" aria-hidden="true" />
                      {repo.forks_count}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(repo.updated_at).getFullYear()}</span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
