class BankAccount {
  const BankAccount({required this.id, required this.name, required this.balance, this.type = 'bank'});

  final String id;
  final String name;
  final double balance;
  final String type;

  Map<String, dynamic> toMap() => {
        'id': id,
        'name': name,
        'balance': balance,
        'type': type,
      };

  static BankAccount fromMap(Map<String, dynamic> m) => BankAccount(
        id: m['id'] as String,
        name: m['name'] as String,
        balance: (m['balance'] as num).toDouble(),
        type: m['type'] as String? ?? 'bank',
      );
}
