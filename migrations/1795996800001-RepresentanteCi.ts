import { MigrationInterface, QueryRunner } from 'typeorm'

/** C.I. del representante del cliente: sale en la firma del cliente y en la nota de compromiso */
export class RepresentanteCi1795996800001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE representante ADD COLUMN IF NOT EXISTS ci varchar(30)`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE representante DROP COLUMN IF EXISTS ci`)
  }
}
