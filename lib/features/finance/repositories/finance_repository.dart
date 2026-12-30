import 'package:uuid/uuid.dart';
import '../../../core/storage/database.dart';
import '../models/bank_account.dart';

class FinanceRepository {
  FinanceRepository._();
  static final FinanceRepository instance = FinanceRepository._();
  final _uuid = const Uuid();

  Future<List<BankAccount>> all() async {
    final db = await AppDatabase.instance.database;
    final rows = await db.query('accounts');
    return rows.map(BankAccount.fromMap).toList();
  }

  Future<double> totalBalance() async {
    final accounts = await all();
    return accounts.fold<double>(0.0, (s, a) => s + a.balance);
  }

  Future<void> add(String name, double balance, {String type = 'bank'}) async {
    final db = await AppDatabase.instance.database;
    await db.insert('accounts', {
      'id': _uuid.v4(),
      'name': name,
      'balance': balance,
      'type': type,
    });
  }

  Future<void> delete(String id) async {
    final db = await AppDatabase.instance.database;
    await db.delete('accounts', where: 'id = ?', whereArgs: [id]);
  }
}
