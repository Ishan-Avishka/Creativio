import { describe, it, expect, vi, beforeEach } from 'vitest';
import { addFavorite, deleteFavorite, listFavorites, generateNames } from '../controllers/brandController.js';

vi.mock('../models/Favorite.js', () => ({
  default: {
    find: vi.fn(),
    findOne: vi.fn(),
    findOneAndDelete: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock('../models/BrandHistory.js', () => ({
  default: {
    find: vi.fn(),
    findOneAndDelete: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock('mongoose', () => ({
  default: {
    connection: { readyState: 1 },
  },
}));

function mockResponse() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

function mockRequest(overrides = {}) {
  return {
    body: {},
    params: {},
    userId: null,
    ...overrides,
  };
}

describe('generateNames', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 201 with suggestions for valid input', async () => {
    const { default: BrandHistory } = await import('../models/BrandHistory.js');
    BrandHistory.create.mockResolvedValue({ _id: 'hist1' });

    const req = mockRequest({ body: { keywords: 'tech, smart' } });
    const res = mockResponse();
    const next = vi.fn();

    await generateNames(req, res, next);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalled();
    const data = res.json.mock.calls[0][0];
    expect(data).toHaveProperty('suggestions');
    expect(Array.isArray(data.suggestions)).toBe(true);
    expect(data.suggestions.length).toBeGreaterThan(0);
  });

  it('handles empty keywords gracefully', async () => {
    const { default: BrandHistory } = await import('../models/BrandHistory.js');
    BrandHistory.create.mockResolvedValue({ _id: 'hist2' });

    const req = mockRequest({ body: { keywords: '' } });
    const res = mockResponse();
    const next = vi.fn();

    await generateNames(req, res, next);

    expect(res.status).toHaveBeenCalledWith(201);
    const data = res.json.mock.calls[0][0];
    expect(data.suggestions.length).toBeGreaterThan(0);
  });
});

describe('addFavorite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects missing name', async () => {
    const req = mockRequest({ body: {} });
    const res = mockResponse();
    const next = vi.fn();

    await addFavorite(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'A brand name is required' });
  });

  it('rejects empty name after trim', async () => {
    const req = mockRequest({ body: { name: '   ' } });
    const res = mockResponse();
    const next = vi.fn();

    await addFavorite(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('rejects duplicate name via normalized lookup', async () => {
    const { default: Favorite } = await import('../models/Favorite.js');
    Favorite.findOne.mockResolvedValue({ _id: 'existing', name: 'TechFlow' });

    const req = mockRequest({
      body: { name: 'TechFlow' },
      userId: 'user1',
    });
    const res = mockResponse();
    const next = vi.fn();

    await addFavorite(req, res, next);

    expect(Favorite.findOne).toHaveBeenCalledWith({
      nameLower: 'techflow',
      user: 'user1',
    });
    expect(res.status).toHaveBeenCalledWith(409);
  });

  it('creates favorite with valid data', async () => {
    const { default: Favorite } = await import('../models/Favorite.js');
    Favorite.findOne.mockResolvedValue(null);
    Favorite.create.mockResolvedValue({
      _id: 'newfav',
      name: 'TechFlow',
      nameLower: 'techflow',
      keywords: ['tech'],
    });

    const req = mockRequest({
      body: { name: 'TechFlow', keywords: 'tech' },
      userId: 'user1',
    });
    const res = mockResponse();
    const next = vi.fn();

    await addFavorite(req, res, next);

    expect(Favorite.create).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

describe('listFavorites', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('filters by userId when present', async () => {
    const { default: Favorite } = await import('../models/Favorite.js');
    Favorite.find.mockReturnValue({ sort: vi.fn().mockResolvedValue([]) });

    const req = mockRequest({ userId: 'user1' });
    const res = mockResponse();
    const next = vi.fn();

    await listFavorites(req, res, next);

    expect(Favorite.find).toHaveBeenCalledWith({ user: 'user1' });
  });

  it('returns all favorites when no user', async () => {
    const { default: Favorite } = await import('../models/Favorite.js');
    Favorite.find.mockReturnValue({ sort: vi.fn().mockResolvedValue([]) });

    const req = mockRequest({});
    const res = mockResponse();
    const next = vi.fn();

    await listFavorites(req, res, next);

    expect(Favorite.find).toHaveBeenCalledWith({});
  });
});

describe('deleteFavorite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('scopes delete by userId', async () => {
    const { default: Favorite } = await import('../models/Favorite.js');
    Favorite.findOneAndDelete.mockResolvedValue({ _id: 'fav1' });

    const req = mockRequest({
      params: { id: 'fav1' },
      userId: 'user1',
    });
    const res = mockResponse();
    const next = vi.fn();

    await deleteFavorite(req, res, next);

    expect(Favorite.findOneAndDelete).toHaveBeenCalledWith({
      _id: 'fav1',
      user: 'user1',
    });
  });
});
