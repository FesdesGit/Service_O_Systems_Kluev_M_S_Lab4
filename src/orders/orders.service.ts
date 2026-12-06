import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Product } from '../entities/product.entity';
import { User } from '../entities/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly dataSource: DataSource, // Для транзакций
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const { customerId, items, ...orderData } = createOrderDto;

    const customer = await this.userRepository.findOneBy({ id: customerId });
    if (!customer) throw new NotFoundException('Пользователь не найден');

    const order = this.orderRepository.create({
      ...orderData,
      customer,
      status: 'created',
      totalAmount: 0,
      items: [],
    });

    for (const item of items) {
      const product = await this.productRepository.findOneBy({ id: item.productId });
      if (!product) throw new NotFoundException(`Товар ${item.productId} не найден`);
      if (product.quantity < item.quantity) {
        throw new BadRequestException(`Товара "${product.name}" не хватает на складе`);
      }

      const orderItem = new OrderItem();
      orderItem.product = product;
      orderItem.quantity = item.quantity;
      orderItem.price = product.price;
      orderItem.subtotal = product.price * item.quantity;

      order.items.push(orderItem);
      order.totalAmount += orderItem.subtotal;
      
      // Уменьшаем остаток на складе
      product.quantity -= item.quantity;
      await this.productRepository.save(product);
    }

    return this.orderRepository.save(order);
  }

  async findAll(): Promise<Readonly<Order[]>> {
    const orders = await this.orderRepository.find({ relations: {customer: true, items: {product: true}} });
    return Object.freeze(orders);
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: {customer: true, items: {product: true}},
    });
    if (!order) throw new NotFoundException(`Заказ ${id} не найден`);
    return order;
  }

  async cancel(id: string): Promise<Order> {
    const order = await this.findOne(id);
    if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
      throw new BadRequestException('Заказ уже нельзя отменить');
    }
    order.status = 'cancelled';
    return this.orderRepository.save(order);
  }
}