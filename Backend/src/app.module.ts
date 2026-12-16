import { Module, RequestMethod, type MiddlewareConsumer, type NestModule } from '@nestjs/common';
import { AppConfigModule } from './config/config.module';
import { LoggerModule } from './logger/logger.module';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { RealtimeModule } from './realtime/realtime.module';
import { RealtimeGatewayModule } from './realtime/realtime-gateway.module';
import { AuditModule } from './audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { AdminModule } from './modules/admin/admin.module';
import { PortalModule } from './modules/portal/portal.module';
import { UsersModule } from './modules/users/users.module';
import { PatientModule } from './modules/patient/patient.module';
import { HospitalModule } from './modules/hospital/hospital.module';
import { DepartmentModule } from './modules/department/department.module';
import { DoctorModule } from './modules/doctor/doctor.module';
import { AppointmentModule } from './modules/appointment/appointment.module';
import { QueueModule } from './modules/queue/queue.module';
import { NotificationModule } from './modules/notification/notification.module';
import { DeviceModule } from './modules/device/device.module';
import { SupportModule } from './modules/support/support.module';
import { SettingsModule } from './modules/settings/settings.module';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';

// Root module. Wires infrastructure (config, logger, prisma, realtime emitter,
// auth) and the Phase 11A feature modules, plus the Socket.IO gateway.
@Module({
  imports: [
    AppConfigModule,
    LoggerModule,
    PrismaModule,
    RealtimeModule,
    AuditModule,
    AuthModule,
    HealthModule,
    UsersModule,
    PatientModule,
    HospitalModule,
    DepartmentModule,
    DoctorModule,
    AppointmentModule,
    QueueModule,
    NotificationModule,
    DeviceModule,
    SupportModule,
    SettingsModule,
    AdminModule,
    PortalModule,
    RealtimeGatewayModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes({ path: '*path', method: RequestMethod.ALL });
  }
}
