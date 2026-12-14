import type { NodeTypes } from '@xyflow/react';
import { TextMessageNodeComponent } from './TextMessageNode';
import { ConditionNodeComponent } from './ConditionNode';
import { StartNodeComponent } from './StartNode';
import { EndNodeComponent } from './EndNode';
import {
  ImageMessageNodeComponent, MenuMessageNodeComponent,
  CategorySelectionNodeComponent, ProductDetailsNodeComponent,
  RemoveFromCartNodeComponent, CartSummaryNodeComponent,
  CustomerInputNodeComponent, DeliverySelectionNodeComponent,
  PickupSelectionNodeComponent, PromoValidationNodeComponent,
  PaymentMethodNodeComponent, OrderConfirmationNodeComponent,
  LocalNotificationNodeComponent, OperatorHandoffNodeComponent,
} from './AllNodes';

export const nodeTypes = {
  start: StartNodeComponent,
  text_message: TextMessageNodeComponent,
  image_message: ImageMessageNodeComponent,
  menu_message: MenuMessageNodeComponent,
  button_selection: StartNodeComponent,
  category_selection: CategorySelectionNodeComponent,
  product_details: ProductDetailsNodeComponent,
  add_to_cart: RemoveFromCartNodeComponent,
  remove_from_cart: RemoveFromCartNodeComponent,
  cart_summary: CartSummaryNodeComponent,
  customer_input: CustomerInputNodeComponent,
  delivery_selection: DeliverySelectionNodeComponent,
  pickup_selection: PickupSelectionNodeComponent,
  condition: ConditionNodeComponent,
  variable_assignment: StartNodeComponent,
  promo_validation: PromoValidationNodeComponent,
  payment_method: PaymentMethodNodeComponent,
  order_confirmation: OrderConfirmationNodeComponent,
  create_order: OrderConfirmationNodeComponent,
  local_notification: LocalNotificationNodeComponent,
  operator_handoff: OperatorHandoffNodeComponent,
  end_conversation: EndNodeComponent,
} satisfies NodeTypes;
