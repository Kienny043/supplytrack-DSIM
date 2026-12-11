from django.db import transaction
from rest_framework import serializers

from .models import (ActivityLog, Category, InventoryItem, ReleaseVerification, RequestApproval,
                     StockTransaction, SupplyRequest, SupplyRequestItem, User)


class UserSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'name', 'email', 'department', 'position', 'role', 'role_display',
                  'is_active', 'password', 'date_joined']
        read_only_fields = ['date_joined']

    def create(self, validated):
        password = validated.pop('password', None)
        if not password:
            raise serializers.ValidationError({'password': 'Password is required for new users.'})
        user = User(**validated)
        user.set_password(password)
        user.save()
        return user

    def update(self, instance, validated):
        password = validated.pop('password', None)
        for k, v in validated.items():
            setattr(instance, k, v)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class ProfileSerializer(serializers.ModelSerializer):
    """What a user may edit about themselves (not role/active)."""
    role_display = serializers.CharField(source='get_role_display', read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'name', 'email', 'department', 'position', 'role', 'role_display']
        read_only_fields = ['username', 'role']


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name']


class InventoryItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    status = serializers.CharField(read_only=True)
    suggested_reorder_quantity = serializers.IntegerField(read_only=True)

    class Meta:
        model = InventoryItem
        fields = ['id', 'item_code', 'name', 'category', 'category_name', 'description', 'unit',
                  'available_quantity', 'reorder_level', 'status', 'suggested_reorder_quantity',
                  'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class InventoryItemUpdateSerializer(InventoryItemSerializer):
    """Editing an item: quantity changes must go through Stock In / release so they are recorded."""
    class Meta(InventoryItemSerializer.Meta):
        read_only_fields = ['created_at', 'updated_at', 'available_quantity']


class SupplyRequestItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='item.name', read_only=True)
    item_code = serializers.CharField(source='item.item_code', read_only=True)
    unit = serializers.CharField(source='item.unit', read_only=True)
    available_quantity = serializers.IntegerField(source='item.available_quantity', read_only=True)
    item_status = serializers.CharField(source='item.status', read_only=True)

    class Meta:
        model = SupplyRequestItem
        fields = ['id', 'item', 'item_name', 'item_code', 'unit', 'requested_quantity',
                  'released_quantity', 'available_quantity', 'item_status']
        read_only_fields = ['released_quantity']

    def validate_requested_quantity(self, v):
        if v <= 0:
            raise serializers.ValidationError('Quantity must be greater than zero.')
        return v


class RequestApprovalSerializer(serializers.ModelSerializer):
    decided_by_name = serializers.CharField(source='decided_by.__str__', read_only=True)

    class Meta:
        model = RequestApproval
        fields = ['id', 'decision', 'decided_by', 'decided_by_name', 'decided_at', 'reason']


class ReleaseVerificationSerializer(serializers.ModelSerializer):
    verified_by_name = serializers.CharField(source='verified_by.__str__', read_only=True)

    class Meta:
        model = ReleaseVerification
        fields = ['id', 'id_type_presented', 'id_number', 'verified_by', 'verified_by_name',
                  'requester_signature', 'releasing_signature', 'released_at', 'confirmed']


class SupplyRequestSerializer(serializers.ModelSerializer):
    items = SupplyRequestItemSerializer(many=True)
    requester_name = serializers.CharField(source='requester.__str__', read_only=True)
    requester_position = serializers.CharField(source='requester.position', read_only=True)
    requester_email = serializers.CharField(source='requester.email', read_only=True)
    approvals = RequestApprovalSerializer(many=True, read_only=True)
    release = ReleaseVerificationSerializer(read_only=True)

    class Meta:
        model = SupplyRequest
        fields = ['id', 'request_no', 'requester', 'requester_name', 'requester_position', 'requester_email',
                  'department', 'request_date', 'purpose', 'remarks', 'requester_signature', 'status',
                  'rejection_reason', 'items', 'approvals', 'release']
        read_only_fields = ['request_no', 'requester', 'department', 'request_date', 'status',
                            'rejection_reason']

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError('Add at least one item.')
        ids = [i['item'].pk for i in items]
        if len(ids) != len(set(ids)):
            raise serializers.ValidationError('Each item can only appear once per request.')
        return items

    @transaction.atomic
    def create(self, validated):
        items = validated.pop('items')
        user = self.context['request'].user
        req = SupplyRequest.objects.create(requester=user, department=user.department,
                                           status=SupplyRequest.PENDING, **validated)
        for line in items:
            SupplyRequestItem.objects.create(request=req, **line)
        return req


class SupplyRequestListSerializer(serializers.ModelSerializer):
    requester_name = serializers.CharField(source='requester.__str__', read_only=True)
    item_count = serializers.IntegerField(source='items.count', read_only=True)
    released_at = serializers.DateTimeField(source='release.released_at', read_only=True, default=None)

    class Meta:
        model = SupplyRequest
        fields = ['id', 'request_no', 'requester_name', 'department', 'request_date', 'purpose', 'status',
                  'rejection_reason', 'item_count', 'released_at']


class StockTransactionSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='item.name', read_only=True)
    item_code = serializers.CharField(source='item.item_code', read_only=True)
    unit = serializers.CharField(source='item.unit', read_only=True)
    responsible_person_name = serializers.CharField(source='responsible_person.__str__', read_only=True)
    related_request_no = serializers.CharField(source='related_request.request_no', read_only=True, default=None)

    class Meta:
        model = StockTransaction
        fields = ['id', 'reference_no', 'item', 'item_name', 'item_code', 'unit', 'type', 'quantity',
                  'previous_quantity', 'updated_quantity', 'source_or_recipient', 'responsible_person',
                  'responsible_person_name', 'related_request', 'related_request_no', 'date', 'remarks']


class StockInSerializer(serializers.Serializer):
    item = serializers.PrimaryKeyRelatedField(queryset=InventoryItem.objects.all())
    quantity = serializers.IntegerField(min_value=1)
    date = serializers.DateTimeField(required=False)
    source = serializers.CharField(max_length=200)
    receiving_personnel = serializers.CharField(max_length=150, required=False, allow_blank=True)
    remarks = serializers.CharField(required=False, allow_blank=True)


class ActivityLogSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.__str__', read_only=True, default='System')

    class Meta:
        model = ActivityLog
        fields = ['id', 'user', 'user_name', 'action', 'details', 'timestamp']
