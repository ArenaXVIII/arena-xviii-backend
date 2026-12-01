import { Column, Entity, PrimaryColumn } from 'typeorm';
import { TaskStatus } from '../../../common/enum/task-status.enum.js';

@Entity({ name: 'event_tasks' })
export class TaskOrmEntity {
  @PrimaryColumn({ type: 'uuid', name: 'taskId' })
  taskId!: string;

  @Column({ type: 'uuid', name: 'eventId' })
  eventId!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'text', nullable: true })
  responsible!: string | null;

  @Column({ type: 'text' })
  status!: TaskStatus;

  @Column({ type: 'timestamptz', name: 'createdAt' })
  createdAt!: Date;

  @Column({ type: 'timestamptz', name: 'updatedAt' })
  updatedAt!: Date;
}
