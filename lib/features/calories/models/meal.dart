class MealEntry {
  const MealEntry({required this.id, required this.name, required this.calories, required this.eatenAt});

  final String id;
  final String name;
  final int calories;
  final String eatenAt;

  Map<String, dynamic> toMap() => {
        'id': id,
        'name': name,
        'calories': calories,
        'eaten_at': eatenAt,
      };

  static MealEntry fromMap(Map<String, dynamic> m) => MealEntry(
        id: m['id'] as String,
        name: m['name'] as String,
        calories: m['calories'] as int,
        eatenAt: m['eaten_at'] as String,
      );
}
