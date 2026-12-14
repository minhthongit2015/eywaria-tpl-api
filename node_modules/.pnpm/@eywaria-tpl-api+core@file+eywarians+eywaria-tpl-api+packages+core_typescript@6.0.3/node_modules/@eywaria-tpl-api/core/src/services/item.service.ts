import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { CreateItem, ItemResponse } from '../schemas/item.schema.js';
import { NotFoundError } from '../errors.js';

// Prisma 7 requires a driver adapter — the connection string is no longer
// read from `schema.prisma` (see `prisma.config.ts` for the CLI-side config).
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

interface ItemRecord {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
}

function toItemResponse(item: ItemRecord): ItemResponse {
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    createdAt: item.createdAt.toISOString(),
  };
}

export class ItemService {
  private prisma = new PrismaClient({ adapter });

  async findAll(): Promise<ItemResponse[]> {
    const items = await this.prisma.item.findMany({ orderBy: { name: 'asc' } });
    return items.map(toItemResponse);
  }

  async findById(id: string): Promise<ItemResponse> {
    const item = await this.prisma.item.findUnique({ where: { id } });
    if (!item) throw new NotFoundError(`Item ${id} not found`);
    return toItemResponse(item);
  }

  async create(data: CreateItem): Promise<ItemResponse> {
    const item = await this.prisma.item.create({
      data: { name: data.name, description: data.description ?? '' },
    });
    return toItemResponse(item);
  }
}
