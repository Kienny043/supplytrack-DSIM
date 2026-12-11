from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    ROLE_ADMIN = 'admin'
    ROLE_CUSTODIAN = 'custodian'
    ROLE_FACULTY = 'faculty'
    ROLE_CHOICES = [
        (ROLE_ADMIN, 'Administrator'),
        (ROLE_CUSTODIAN, 'Inventory Custodian'),
        (ROLE_FACULTY, 'Faculty / Staff'),
    ]

    name = models.CharField(max_length=150, blank=True)
    department = models.CharField(max_length=150, blank=True)
    position = models.CharField(max_length=150, blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_FACULTY)

    @property
    def is_manager(self):
        """Admin or custodian: can manage inventory and requests."""
        return self.role in (self.ROLE_ADMIN, self.ROLE_CUSTODIAN)

    def __str__(self):
        return self.name or self.username


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        verbose_name_plural = 'categories'
        ordering = ['name']

    def __str__(self):
        return self.name


class InventoryItem(models.Model):
    item_code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=150)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='items')
    description = models.TextField(blank=True)
    unit = models.CharField(max_length=30, default='pieces')
    available_quantity = models.PositiveIntegerField(default=0)
    reorder_level = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    @property
    def status(self):
        if self.available_quantity == 0:
            return 'Out of Stock'
        if self.available_quantity <= self.reorder_level:
            return 'Low Stock'
        return 'In Stock'

    @property
    def suggested_reorder_quantity(self):
        return max(self.reorder_level * 2 - self.available_quantity, 0)

    def __str__(self):
        return f'{self.item_code} - {self.name}'


class SupplyRequest(models.Model):
    PENDING = 'Pending'
    UNDER_REVIEW = 'Under Review'
    APPROVED = 'Approved'
    REJECTED = 'Rejected'
    FOR_RELEASE = 'For Verification and Release'
    RELEASED = 'Released'
    STATUS_CHOICES = [(s, s) for s in (PENDING, UNDER_REVIEW, APPROVED, REJECTED, FOR_RELEASE, RELEASED)]

    request_no = models.CharField(max_length=30, unique=True, editable=False)
    requester = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='supply_requests')
    department = models.CharField(max_length=150, blank=True)
    request_date = models.DateTimeField(default=timezone.now)
    purpose = models.TextField()
    remarks = models.TextField(blank=True)
    requester_signature = models.TextField(blank=True, help_text='Base64 PNG data URL of requester e-signature at submission time')
    status = models.CharField(max_length=40, choices=STATUS_CHOICES, default=PENDING)
    rejection_reason = models.TextField(blank=True)

    class Meta:
        ordering = ['-request_date', '-id']

    @classmethod
    def next_request_no(cls, year=None):
        year = year or timezone.now().year
        prefix = f'REQ-{year}-'
        last = (cls.objects.filter(request_no__startswith=prefix)
                .order_by('-request_no').values_list('request_no', flat=True).first())
        seq = int(last.split('-')[-1]) + 1 if last else 1
        return f'{prefix}{seq:04d}'

    def save(self, *args, **kwargs):
        if not self.request_no:
            self.request_no = self.next_request_no(self.request_date.year if self.request_date else None)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.request_no


class SupplyRequestItem(models.Model):
    request = models.ForeignKey(SupplyRequest, on_delete=models.CASCADE, related_name='items')
    item = models.ForeignKey(InventoryItem, on_delete=models.PROTECT, related_name='request_lines')
    requested_quantity = models.PositiveIntegerField()
    released_quantity = models.PositiveIntegerField(null=True, blank=True)

    def __str__(self):
        return f'{self.request.request_no}: {self.item.name} x{self.requested_quantity}'


class RequestApproval(models.Model):
    DECISION_CHOICES = [('approved', 'Approved'), ('rejected', 'Rejected')]
    request = models.ForeignKey(SupplyRequest, on_delete=models.CASCADE, related_name='approvals')
    decision = models.CharField(max_length=10, choices=DECISION_CHOICES)
    decided_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    decided_at = models.DateTimeField(default=timezone.now)
    reason = models.TextField(blank=True)

    class Meta:
        ordering = ['-decided_at']


class ReleaseVerification(models.Model):
    request = models.OneToOneField(SupplyRequest, on_delete=models.CASCADE, related_name='release')
    id_type_presented = models.CharField(max_length=100)
    id_number = models.CharField(max_length=100)
    verified_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    requester_signature = models.TextField(help_text='Base64 PNG data URL')
    releasing_signature = models.TextField(help_text='Base64 PNG data URL')
    released_at = models.DateTimeField(default=timezone.now)
    confirmed = models.BooleanField(default=False)


class StockTransaction(models.Model):
    IN = 'IN'
    OUT = 'OUT'
    TYPE_CHOICES = [(IN, 'Stock In'), (OUT, 'Stock Out')]

    reference_no = models.CharField(max_length=30, unique=True)
    item = models.ForeignKey(InventoryItem, on_delete=models.PROTECT, related_name='transactions')
    type = models.CharField(max_length=3, choices=TYPE_CHOICES)
    quantity = models.PositiveIntegerField()
    previous_quantity = models.PositiveIntegerField()
    updated_quantity = models.PositiveIntegerField()
    source_or_recipient = models.CharField(max_length=200, blank=True)
    responsible_person = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    related_request = models.ForeignKey(SupplyRequest, on_delete=models.SET_NULL, null=True, blank=True,
                                        related_name='transactions')
    date = models.DateTimeField(default=timezone.now)
    remarks = models.TextField(blank=True)

    class Meta:
        ordering = ['-date', '-id']

    @classmethod
    def next_reference_no(cls, tx_type):
        prefix = f'{"SI" if tx_type == cls.IN else "SO"}-{timezone.now().year}-'
        last = (cls.objects.filter(reference_no__startswith=prefix)
                .order_by('-reference_no').values_list('reference_no', flat=True).first())
        seq = int(last.split('-')[-1]) + 1 if last else 1
        return f'{prefix}{seq:04d}'

    def __str__(self):
        return self.reference_no


class ActivityLog(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=100)
    details = models.TextField(blank=True)
    timestamp = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['-timestamp', '-id']

    def __str__(self):
        return f'{self.timestamp:%Y-%m-%d %H:%M} {self.action}'
