import fs from 'fs';
import path from 'path';
import { ResourceRequest, ResourceItem, AllocationStatus } from '@/types';
import { computeRankingScore } from './ranking';

interface DatabaseSchema {
  requests: ResourceRequest[];
  resources: ResourceItem[];
  votes: Record<string, string[]>; // requestId -> array of voter tokens
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'allocator-db.json');

// Ensure data directory exists
function ensureDbExists(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const initialData = getInitialSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }

  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Error reading DB file, re-initializing:', error);
    const initialData = getInitialSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
}

function writeDb(data: DatabaseSchema) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function getInitialSeedData(): DatabaseSchema {
  const now = new Date();
  
  const req1Time = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(); // 2 days ago
  const req2Time = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(); // 1 day ago
  const req3Time = new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString();      // 5 hours ago
  const req4Time = new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString(); // 12 days ago
  const req5Time = new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString();      // 3 hours ago

  const req1Score = computeRankingScore(28, 'Critical', req1Time);
  const req2Score = computeRankingScore(19, 'High', req2Time);
  const req3Score = computeRankingScore(12, 'High', req3Time);
  const req4Score = computeRankingScore(34, 'Critical', req4Time);
  const req5Score = computeRankingScore(6, 'Medium', req5Time);

  return {
    resources: [
      {
        id: 'res-1',
        name: 'Refurbished Laptops (Core i5 / 16GB)',
        category: 'Laptops & Tech',
        totalQuantity: 25,
        allocatedQuantity: 10,
        availableQuantity: 15,
        unit: 'units',
      },
      {
        id: 'res-2',
        name: 'Emergency Food Ration Kits (1-Month Supply)',
        category: 'Food & Nutrition',
        totalQuantity: 100,
        allocatedQuantity: 40,
        availableQuantity: 60,
        unit: 'kits',
      },
      {
        id: 'res-3',
        name: 'Medical & First Aid Relief Packs',
        category: 'Medical & First Aid',
        totalQuantity: 50,
        allocatedQuantity: 15,
        availableQuantity: 35,
        unit: 'packs',
      },
      {
        id: 'res-4',
        name: 'STEM Textbook & Notebook Grants',
        category: 'Books & Supplies',
        totalQuantity: 60,
        allocatedQuantity: 20,
        availableQuantity: 40,
        unit: 'sets',
      },
    ],
    requests: [
      {
        id: 'req-101',
        requesterName: 'Elena Rostova',
        category: 'Laptops & Tech',
        description: 'Need a working laptop for software development bootcamp and remote computer science courses.',
        quantity: 1,
        urgency: 'Critical',
        submissionDate: req1Time,
        voteCount: 28,
        rankingScore: req1Score.rankingScore,
        scoreBreakdown: req1Score.scoreBreakdown,
        status: 'Pending',
      },
      {
        id: 'req-102',
        requesterName: 'Marcus Vance',
        category: 'Food & Nutrition',
        description: 'Providing daily meal supplies for a community shelter supporting 35 displaced families.',
        quantity: 15,
        urgency: 'Critical',
        submissionDate: req4Time,
        voteCount: 34,
        rankingScore: req4Score.rankingScore,
        scoreBreakdown: req4Score.scoreBreakdown,
        status: 'Allocated',
        allocatedAt: req2Time,
      },
      {
        id: 'req-103',
        requesterName: 'Aisha Omar',
        category: 'Medical & First Aid',
        description: 'First aid kits and insulin cooling pouches for elderly neighborhood clinic patients.',
        quantity: 5,
        urgency: 'High',
        submissionDate: req2Time,
        voteCount: 19,
        rankingScore: req2Score.rankingScore,
        scoreBreakdown: req2Score.scoreBreakdown,
        status: 'Pending',
      },
      {
        id: 'req-104',
        requesterName: 'David Chen',
        category: 'Books & Supplies',
        description: 'Textbooks and educational supplies for high school students preparing for university entrance exams.',
        quantity: 4,
        urgency: 'High',
        submissionDate: req3Time,
        voteCount: 12,
        rankingScore: req3Score.rankingScore,
        scoreBreakdown: req3Score.scoreBreakdown,
        status: 'Pending',
      },
      {
        id: 'req-105',
        requesterName: 'Sofia Gomez',
        category: 'Laptops & Tech',
        description: 'Tablet for primary school online learning modules.',
        quantity: 1,
        urgency: 'Medium',
        submissionDate: req5Time,
        voteCount: 6,
        rankingScore: req5Score.rankingScore,
        scoreBreakdown: req5Score.scoreBreakdown,
        status: 'Pending',
      },
    ],
    votes: {
      'req-101': ['demo-voter-1', 'demo-voter-2'],
      'req-102': ['demo-voter-3'],
    },
  };
}

/**
 * Retrieves all requests, recalculating live ranks to account for time passage
 */
export function getAllRequests(): ResourceRequest[] {
  const db = ensureDbExists();
  let updated = false;

  const requestsWithFreshScores = db.requests.map((req) => {
    const { rankingScore, scoreBreakdown } = computeRankingScore(
      req.voteCount,
      req.urgency,
      req.submissionDate
    );

    if (
      req.rankingScore !== rankingScore ||
      req.scoreBreakdown.timePoints !== scoreBreakdown.timePoints
    ) {
      updated = true;
      return {
        ...req,
        rankingScore,
        scoreBreakdown,
      };
    }
    return req;
  });

  if (updated) {
    db.requests = requestsWithFreshScores;
    writeDb(db);
  }

  // Sort by rankingScore descending
  return requestsWithFreshScores.sort((a, b) => b.rankingScore - a.rankingScore);
}

/**
 * Creates a new resource request
 */
export function createRequest(data: {
  requesterName: string;
  category: string;
  description: string;
  quantity: number;
  urgency: ResourceRequest['urgency'];
}): ResourceRequest {
  const db = ensureDbExists();
  const submissionDate = new Date().toISOString();
  const id = `req-${Date.now().toString(36)}`;
  
  const { rankingScore, scoreBreakdown } = computeRankingScore(0, data.urgency, submissionDate);

  const newReq: ResourceRequest = {
    id,
    requesterName: data.requesterName,
    category: data.category,
    description: data.description,
    quantity: data.quantity,
    urgency: data.urgency,
    submissionDate,
    voteCount: 0,
    rankingScore,
    scoreBreakdown,
    status: 'Pending',
  };

  db.requests.unshift(newReq);
  writeDb(db);
  return newReq;
}

/**
 * Registers an upvote for a request with duplicate prevention safeguard
 */
export function voteForRequest(
  requestId: string,
  voterToken: string
): { success: boolean; message: string; request?: ResourceRequest } {
  const db = ensureDbExists();
  const reqIndex = db.requests.findIndex((r) => r.id === requestId);

  if (reqIndex === -1) {
    return { success: false, message: 'Request not found' };
  }

  if (!db.votes[requestId]) {
    db.votes[requestId] = [];
  }

  // Duplicate check
  if (db.votes[requestId].includes(voterToken)) {
    return {
      success: false,
      message: 'You have already voted for this request!',
      request: db.requests[reqIndex],
    };
  }

  // Record vote
  db.votes[requestId].push(voterToken);
  db.requests[reqIndex].voteCount += 1;

  // Recalculate score
  const { rankingScore, scoreBreakdown } = computeRankingScore(
    db.requests[reqIndex].voteCount,
    db.requests[reqIndex].urgency,
    db.requests[reqIndex].submissionDate
  );

  db.requests[reqIndex].rankingScore = rankingScore;
  db.requests[reqIndex].scoreBreakdown = scoreBreakdown;

  writeDb(db);

  return {
    success: true,
    message: 'Vote counted successfully!',
    request: db.requests[reqIndex],
  };
}

/**
 * Retrieves resource inventory items
 */
export function getAllResources(): ResourceItem[] {
  const db = ensureDbExists();
  return db.resources;
}

/**
 * Adds a new resource item to inventory
 */
export function createResource(data: {
  name: string;
  category: string;
  totalQuantity: number;
  unit: string;
}): ResourceItem {
  const db = ensureDbExists();
  const id = `res-${Date.now().toString(36)}`;
  
  const newItem: ResourceItem = {
    id,
    name: data.name,
    category: data.category,
    totalQuantity: data.totalQuantity,
    allocatedQuantity: 0,
    availableQuantity: data.totalQuantity,
    unit: data.unit || 'units',
  };

  db.resources.push(newItem);
  writeDb(db);
  return newItem;
}

/**
 * Updates allocation status of a request and optionally adjusts inventory
 */
export function updateAllocationStatus(
  requestId: string,
  status: AllocationStatus,
  resourceId?: string
): { success: boolean; request?: ResourceRequest; message?: string } {
  const db = ensureDbExists();
  const req = db.requests.find((r) => r.id === requestId);

  if (!req) {
    return { success: false, message: 'Request not found' };
  }

  const previousStatus = req.status;
  req.status = status;

  if (status === 'Allocated') {
    req.allocatedAt = new Date().toISOString();
    req.allocatedResourceId = resourceId;

    // Deduct from matching resource inventory if specified
    if (resourceId) {
      const resItem = db.resources.find((r) => r.id === resourceId);
      if (resItem) {
        const qtyToAllocate = Math.min(req.quantity, resItem.availableQuantity);
        resItem.allocatedQuantity += qtyToAllocate;
        resItem.availableQuantity = Math.max(0, resItem.totalQuantity - resItem.allocatedQuantity);
      }
    }
  } else if (previousStatus === 'Allocated') {
    // Revert resource deduction if previously allocated
    if (req.allocatedResourceId) {
      const resItem = db.resources.find((r) => r.id === req.allocatedResourceId);
      if (resItem) {
        resItem.allocatedQuantity = Math.max(0, resItem.allocatedQuantity - req.quantity);
        resItem.availableQuantity = resItem.totalQuantity - resItem.allocatedQuantity;
      }
    }
    req.allocatedAt = undefined;
    req.allocatedResourceId = undefined;
  }

  writeDb(db);
  return { success: true, request: req };
}

/**
 * Deletes a request (Admin tool)
 */
export function deleteRequest(requestId: string): boolean {
  const db = ensureDbExists();
  const initialCount = db.requests.length;
  db.requests = db.requests.filter((r) => r.id !== requestId);
  delete db.votes[requestId];
  
  if (db.requests.length !== initialCount) {
    writeDb(db);
    return true;
  }
  return false;
}

/**
 * Computes dashboard overview statistics
 */
export function getStats() {
  const db = ensureDbExists();
  const requests = getAllRequests();
  const totalVotes = requests.reduce((sum, r) => sum + r.voteCount, 0);
  const allocatedRequests = requests.filter((r) => r.status === 'Allocated').length;
  const totalResourcesAvailable = db.resources.reduce((sum, r) => sum + r.availableQuantity, 0);

  const categoryBreakdown: Record<string, number> = {};
  requests.forEach((r) => {
    categoryBreakdown[r.category] = (categoryBreakdown[r.category] || 0) + 1;
  });

  return {
    totalRequests: requests.length,
    totalVotes,
    allocatedRequests,
    totalResourcesAvailable,
    categoryBreakdown,
  };
}
