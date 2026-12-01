import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../entities/task.entity.js';
import { ITasksRepository } from '../repositories/tasks.repository.interface.js';
import { TaskMapper } from './task.mapper.js';
import { TaskOrmEntity } from './task.orm-entity.js';

@Injectable()
export class TypeOrmTasksRepository implements ITasksRepository {
  constructor(
    @InjectRepository(TaskOrmEntity)
    private readonly repository: Repository<TaskOrmEntity>,
  ) {}

  async findById(taskId: string): Promise<Task | null> {
    const entity = await this.repository.findOne({ where: { taskId } });
    return entity ? TaskMapper.toDomain(entity) : null;
  }

  async save(task: Task): Promise<Task> {
    const entity = await this.repository.save(TaskMapper.toPersistence(task));
    return TaskMapper.toDomain(entity);
  }

  async listByEventId(eventId: string): Promise<Task[]> {
    const entities = await this.repository.find({
      where: { eventId },
      order: { createdAt: 'ASC', taskId: 'ASC' },
    });
    return entities.map((entity) => TaskMapper.toDomain(entity));
  }
}
