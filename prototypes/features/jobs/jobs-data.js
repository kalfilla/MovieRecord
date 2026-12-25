/* MovieRecord Prototype Studio — Jobs data, seeding & status helpers */
(function () {
  'use strict';
  const J = (window.__MR_JOBS__ = window.__MR_JOBS__ || {});
  J.state = J.state || {
    selectedId: null,
    activeFilter: 'all',
    timerHandle: null,
    isInternalTick: false,
  };

  const MOVE_PHASES = [
    'PREFLIGHT',
    'STAGING_COPY',
    'VERIFYING',
    'CUTOVER',
    'CATALOG_SWITCH',
    'SOURCE_DISPOSITION',
  ];

  const STORAGE_MOVE_QUEUE_KEY = 'mr.proto.storageMoveJobs';

  function loadQueuedMoveJobs() {
    try {
      const raw = window.localStorage.getItem(STORAGE_MOVE_QUEUE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_e) {
      return [];
    }
  }

  function ensureMoveJobsSeeded() {
    const shell = window.MovieRecordShell;
    if (!shell || !shell.jobs) return;
    const existing = shell.jobs.list();
    const existingIds = new Set(existing.map((j) => j.id));

    // Seed one demo STORAGE_MOVE job if none exist
    if (!existing.some((j) => inferJobType(j) === 'STORAGE_MOVE')) {
      const seeded = {
        id: 'JOB-MV-101',
        type: 'STORAGE_MOVE',
        title: 'Mover serie: Star Horizon S01 → NAS-02',
        source: 'NAS-01 /series/Star Horizon/ → NAS-02 /media/series/Star Horizon/',
        status: 'running',
        progress: 64,
        stage: 2,
        itemsDone: 8,
        itemsTotal: 12,
        warnings: 0,
        errors: 0,
        leaseOwner: 'move-worker-01 (fence #512)',
        movePairs: [
          {
            source: 'NAS-01 /series/Star Horizon/S01E01-E06',
            target: 'NAS-02 /media/series/Star Horizon/',
            phase: 'VERIFYING',
            progress: 100,
            bytesLabel: '14.2 GiB',
            status: 'done',
          },
          {
            source: 'NAS-01 /series/Star Horizon/S01E07-E12',
            target: 'NAS-02 /media/series/Star Horizon/',
            phase: 'STAGING_COPY',
            progress: 48,
            bytesLabel: '13.8 GiB',
            status: 'running',
          },
        ],
        logs: [
          '[' + nowTime() + '] INFO  PREFLIGHT passed: quota OK, reserve margin preserved',
          '[' + nowTime() + '] INFO  STAGING_COPY pair 1 complete (14.2 GiB)',
          '[' + nowTime() + '] INFO  VERIFYING SHA-256 checksums for pair 1',
        ],
      };
      if (!existingIds.has(seeded.id) && typeof shell.jobs.add === 'function') {
        shell.jobs.add(seeded);
      } else if (!existingIds.has(seeded.id) && typeof shell.jobs.create === 'function') {
        shell.jobs.create(seeded);
      }
    }

    // Import newly queued STORAGE_MOVE jobs from localStorage
    loadQueuedMoveJobs().forEach((mj) => {
      if (mj && mj.id && !existingIds.has(mj.id)) {
        if (typeof shell.jobs.add === 'function') shell.jobs.add(mj);
        else if (typeof shell.jobs.create === 'function') shell.jobs.create(mj);
        existingIds.add(mj.id);
      }
    });
  }

  function inferJobType(job) {
    if (job && typeof job.type === 'string' && job.type.trim()) return job.type.trim();
    const hay = String((job && job.title) || '') + ' ' + String((job && job.source) || '');
    const low = hay.toLowerCase();
    if (low.includes('publicar') || low.includes('biblioteca') || low.includes('library')) {
      return 'LIBRARY_PUBLISH';
    }
    if (low.includes('normaliz') || low.includes('duplicad') || low.includes('plan')) {
      return 'STORAGE_NORMALIZE';
    }
    return 'STORAGE_SCAN';
  }

  function matchesFilter(job, filter) {
    const t = inferJobType(job);
    if (filter === 'storage') return t.startsWith('STORAGE_');
    if (filter === 'libraries') return t.startsWith('LIBRARY_');
    return true;
  }

  function statusLabel(status, l) {
    if (status === 'running') return l.stRunning;
    if (status === 'paused') return l.stPaused;
    if (status === 'queued') return l.stQueued;
    if (status === 'done') return l.stDone;
    if (status === 'review') return l.stReview;
    if (status === 'cancelled') return l.stCancelled;
    return l.stError;
  }

  function statusPillClass(status) {
    if (status === 'done') return 'mr-job-pill mr-job-pill--ok';
    if (status === 'running') return 'mr-job-pill mr-job-pill--info';
    if (status === 'review' || status === 'queued' || status === 'paused')
      return 'mr-job-pill mr-job-pill--warn';
    return 'mr-job-pill mr-job-pill--error';
  }

  function progressColorClass(status) {
    if (status === 'done') return 'mr-prog-bar--success';
    if (status === 'error' || status === 'cancelled') return 'mr-prog-bar--error';
    if (status === 'review' || status === 'paused' || status === 'queued')
      return 'mr-prog-bar--warn';
    return 'mr-prog-bar--accent';
  }

  function nowTime() {
    return new Date().toISOString().slice(11, 19);
  }

  function updateFilterUrl() {
    try {
      const url = new URL(window.location.href);
      if (J.state.activeFilter === 'all') url.searchParams.delete('type');
      else url.searchParams.set('type', J.state.activeFilter);
      if (selectedId) url.searchParams.set('job', selectedId);
      else url.searchParams.delete('job');
      window.history.replaceState({}, '', url.toString());
    } catch (_e) {
      // ignore
    }
  }

  J.MOVE_PHASES = MOVE_PHASES;
  J.STORAGE_MOVE_QUEUE_KEY = STORAGE_MOVE_QUEUE_KEY;
  J.loadQueuedMoveJobs = loadQueuedMoveJobs;
  J.ensureMoveJobsSeeded = ensureMoveJobsSeeded;
  J.inferJobType = inferJobType;
  J.matchesFilter = matchesFilter;
  J.statusLabel = statusLabel;
  J.statusPillClass = statusPillClass;
  J.progressColorClass = progressColorClass;
  J.nowTime = nowTime;
  J.updateFilterUrl = updateFilterUrl;
})();
