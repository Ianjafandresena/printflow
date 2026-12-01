import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { ProductCategory } from './entities/product-category.entity.js';
import { ProductCategoriesService } from './product-categories.service.js';

describe('ProductCategoriesService', () => {
  let service: ProductCategoriesService;
  const categories = {
    create: vi.fn((value: Partial<ProductCategory>) => value),
    find: vi.fn(),
    findOneBy: vi.fn(),
    remove: vi.fn(),
    save: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductCategoriesService,
        { provide: getRepositoryToken(ProductCategory), useValue: categories },
      ],
    }).compile();
    service = module.get(ProductCategoriesService);
  });

  it('creates a category using the validated name', async () => {
    categories.save.mockResolvedValue({ id: 'category-1', name: 'Papier' });

    await expect(service.create({ name: 'Papier' })).resolves.toMatchObject({
      id: 'category-1',
      name: 'Papier',
    });
    expect(categories.create).toHaveBeenCalledWith({ name: 'Papier' });
  });

  it('reports duplicate category names as a conflict', async () => {
    categories.save.mockRejectedValue(
      new QueryFailedError('INSERT', [], { code: '23505' }),
    );

    await expect(service.create({ name: 'Papier' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('prevents deleting categories that are still used by products', async () => {
    categories.findOneBy.mockResolvedValue({
      id: 'category-1',
      name: 'Papier',
    });
    categories.remove.mockRejectedValue(
      new QueryFailedError('DELETE', [], { code: '23503' }),
    );

    await expect(service.remove('category-1')).rejects.toThrow(
      'Cette catégorie est utilisée par des produits et ne peut pas être supprimée.',
    );
  });
});
