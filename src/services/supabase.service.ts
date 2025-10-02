import { Injectable } from '@angular/core';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient;
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor() {
    this.supabase = createClient(
      environment.supabaseUrl,
      environment.supabaseKey
    );

    this.currentUserSubject = new BehaviorSubject<User | null>(null);
    this.currentUser = this.currentUserSubject.asObservable();

    this.supabase.auth.onAuthStateChange((event, session) => {
      this.currentUserSubject.next(session?.user || null);
    });

    this.loadUser();
  }

  private async loadUser() {
    const { data: { user } } = await this.supabase.auth.getUser();
    this.currentUserSubject.next(user);
  }

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  async signUp(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password
    });
    return { data, error };
  }

  async signIn(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  }

  async signOut() {
    const { error } = await this.supabase.auth.signOut();
    return { error };
  }

  async getCategories() {
    const { data, error } = await this.supabase
      .from('categories')
      .select('*')
      .order('name');
    return { data, error };
  }

  async getProducts(categoryId?: string) {
    let query = this.supabase
      .from('products')
      .select('*, categories(name)')
      .order('created_at', { ascending: false });

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    const { data, error } = await query;
    return { data, error };
  }

  async getProduct(id: string) {
    const { data, error } = await this.supabase
      .from('products')
      .select('*, categories(name)')
      .eq('id', id)
      .maybeSingle();
    return { data, error };
  }

  async getCartItems() {
    const { data, error } = await this.supabase
      .from('cart_items')
      .select('*, products(*)')
      .order('created_at', { ascending: false });
    return { data, error };
  }

  async addToCart(productId: string, quantity: number = 1) {
    const { data, error } = await this.supabase
      .from('cart_items')
      .upsert({
        product_id: productId,
        user_id: this.currentUserValue?.id,
        quantity
      }, {
        onConflict: 'user_id,product_id'
      })
      .select();
    return { data, error };
  }

  async updateCartItem(id: string, quantity: number) {
    const { data, error } = await this.supabase
      .from('cart_items')
      .update({ quantity, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select();
    return { data, error };
  }

  async removeFromCart(id: string) {
    const { error } = await this.supabase
      .from('cart_items')
      .delete()
      .eq('id', id);
    return { error };
  }

  async clearCart() {
    const { error } = await this.supabase
      .from('cart_items')
      .delete()
      .eq('user_id', this.currentUserValue?.id);
    return { error };
  }

  async createOrder(totalAmount: number, shippingAddress: any) {
    const { data, error } = await this.supabase
      .from('orders')
      .insert({
        user_id: this.currentUserValue?.id,
        total_amount: totalAmount,
        shipping_address: shippingAddress,
        status: 'pending'
      })
      .select()
      .single();
    return { data, error };
  }

  async createOrderItems(orderId: string, items: any[]) {
    const orderItems = items.map(item => ({
      order_id: orderId,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.products.price
    }));

    const { data, error } = await this.supabase
      .from('order_items')
      .insert(orderItems)
      .select();
    return { data, error };
  }

  async getOrders() {
    const { data, error } = await this.supabase
      .from('orders')
      .select('*, order_items(*, products(*))')
      .order('created_at', { ascending: false });
    return { data, error };
  }
}
