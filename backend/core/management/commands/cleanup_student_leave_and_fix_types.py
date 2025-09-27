from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import connection, transaction

class Command(BaseCommand):
    help = (
        "If any student leave data exists (legacy table), remove it; "
        "otherwise, update user_type values according to the new system "
        "(Admin=1, HOD=2, Staff=3, Student=4)."
    )

    LEGACY_STUDENT_LEAVE_TABLE = 'core_leavereportstudent'

    def table_exists(self, table_name: str) -> bool:
        with connection.cursor() as cursor:
            tables = connection.introspection.table_names(cursor)
        return table_name in tables

    def count_rows(self, table_name: str) -> int:
        with connection.cursor() as cursor:
            cursor.execute(f'SELECT COUNT(*) FROM {table_name}')
            row = cursor.fetchone()
            return int(row[0]) if row else 0

    def delete_all_rows(self, table_name: str) -> int:
        with connection.cursor() as cursor:
            cursor.execute(f'DELETE FROM {table_name}')
            return cursor.rowcount if cursor.rowcount is not None else 0

    @transaction.atomic
    def handle(self, *args, **options):
        User = get_user_model()

        # 1) Check legacy student leave table
        legacy_exists = self.table_exists(self.LEGACY_STUDENT_LEAVE_TABLE)
        if legacy_exists:
            total = self.count_rows(self.LEGACY_STUDENT_LEAVE_TABLE)
            if total > 0:
                deleted = self.delete_all_rows(self.LEGACY_STUDENT_LEAVE_TABLE)
                self.stdout.write(self.style.WARNING(
                    f'Removed {deleted} legacy student leave record(s) from "{self.LEGACY_STUDENT_LEAVE_TABLE}".'
                ))
                self.stdout.write(self.style.SUCCESS('Cleanup completed. Skipping user_type updates as per instruction.'))
                return
            else:
                self.stdout.write('Legacy student leave table exists but has 0 rows.')
        else:
            self.stdout.write('Legacy student leave table not found (already migrated).')

        # 2) No legacy student leave data present -> fix user types per new system
        updated_staff = User.objects.filter(staffs__isnull=False).update(user_type='3')
        updated_students = User.objects.filter(students__isnull=False).update(user_type='4')
        updated_hods = User.objects.filter(hods__isnull=False).update(user_type='2')
        updated_admins = User.objects.filter(is_superuser=True).update(user_type='1')

        self.stdout.write(self.style.SUCCESS(
            f'User types updated -> staff: {updated_staff}, students: {updated_students}, '
            f'hods: {updated_hods}, admins: {updated_admins}'
        ))
        self.stdout.write(self.style.SUCCESS('Operation completed.'))
