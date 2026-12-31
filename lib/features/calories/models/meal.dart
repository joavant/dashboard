class MealEntry {
  const MealEntry({
    required this.id,
    required this.name,
    required this.calories,
    required this.eatenAt,
    this.type = 'Déjeuner',
    this.protein = 0,
    this.carbs = 0,
    this.fat = 0,
  });

  final String id;
  final String name;
  final int calories;
  final String eatenAt;
  final String type;
  final int protein;
  final int carbs;
  final int fat;

  Map<String, dynamic> toMap() => {
        'id': id,
        'name': name,
        'calories': calories,
        'eaten_at': eatenAt,
        'type': type,
        'protein': protein,
        'carbs': carbs,
        'fat': fat,
      };

  static MealEntry fromMap(Map<String, dynamic> m) => MealEntry(
        id: m['id'] as String,
        name: m['name'] as String,
        calories: (m['calories'] as num).toInt(),
        eatenAt: (m['eaten_at'] as String?) ?? '',
        type: (m['type'] as String?) ?? 'Déjeuner',
        protein: (m['protein'] as num?)?.toInt() ?? 0,
        carbs: (m['carbs'] as num?)?.toInt() ?? 0,
        fat: (m['fat'] as num?)?.toInt() ?? 0,
      );
}
