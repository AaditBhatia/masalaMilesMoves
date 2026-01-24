// src/features/myFeature/myFeatureController.ts
import { Request, Response } from 'express';
import myFeatureService from './myFeatureService';

class MyFeatureController {
  async getMyFeature(req: Request, res: Response) {
    try {
      const myFeature = await myFeatureService.getMyFeature();
      res.status(200).json(myFeature);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async createMyFeature(req: Request, res: Response) {
    try {
      const newMyFeature = await myFeatureService.createMyFeature(req.body);
      res.status(201).json(newMyFeature);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

export default new MyFeatureController();

// src/features/myFeature/myFeatureService.ts
import MyFeatureRepository from './myFeatureRepository';
import { MyFeatureData } from './myFeatureTypes';

class MyFeatureService {
  async getMyFeature() {
    return MyFeatureRepository.getMyFeature();
  }

  async createMyFeature(data: MyFeatureData) {
    return MyFeatureRepository.createMyFeature(data);
  }
}

export default new MyFeatureService();

// src/features/myFeature/myFeatureRepository.ts
import { MyFeatureData } from './myFeatureTypes';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

class MyFeatureRepository {
  async getMyFeature() {
    return prisma.myFeature.findMany();
  }

  async createMyFeature(data: MyFeatureData) {
    return prisma.myFeature.create({ data });
  }
}

export default new MyFeatureRepository();

// src/features/myFeature/myFeatureTypes.ts
export interface MyFeatureData {
  name: string;
  description: string;
  // Add any other necessary properties
}