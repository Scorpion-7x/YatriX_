import 'package:flutter/material.dart';

class NewTrip extends StatefulWidget {
  final String startingPoint;
  final String destination;

  const NewTrip({
    super.key,
    required this.startingPoint,
    required this.destination,
  });

  @override
  State<NewTrip> createState() => _TripScreenState();
}

class _TripScreenState extends State<NewTrip> {
  String selectedBudget = '₹25,000';
  String selectedMonth = 'May';
  String selectedInterest = 'Culture';
  String selectedMode = 'By Road';

  int selectedType = 0;

  // ============================================================
  // BUILD
  // ============================================================

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xffF8F9FC),

      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: SingleChildScrollView(
                physics: const BouncingScrollPhysics(),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildHeader(),

                    const SizedBox(height: 18),

                    _buildFilterSection(),

                    const SizedBox(height: 25),

                    _buildTravelTypeSection(),

                    const SizedBox(height: 25),

                    _buildPopularTrips(),

                    const SizedBox(height: 25),
                  ],
                ),
              ),
            ),

            _buildBottomNavigation(),
          ],
        ),
      ),
    );
  }

  // ============================================================
  // HEADER
  // ============================================================

  Widget _buildHeader() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.fromLTRB(18, 18, 18, 20),

      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xff858BC5), Color(0xff7898D8)],
        ),

        borderRadius: BorderRadius.only(
          bottomLeft: Radius.circular(28),
          bottomRight: Radius.circular(28),
        ),
      ),

      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // ------------------------------------------------------
          // TITLE
          // ------------------------------------------------------
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Plan Your Trip',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 25,
                  fontWeight: FontWeight.bold,
                ),
              ),

              // Google Maps button
              GestureDetector(
                onTap: _openGoogleMaps,
                child: Container(
                  width: 46,
                  height: 46,
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.18),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(
                      color: Colors.white.withValues(alpha: 0.2),
                    ),
                  ),
                  child: const Icon(
                    Icons.map_outlined,
                    color: Colors.white,
                    size: 25,
                  ),
                ),
              ),
            ],
          ),

          const SizedBox(height: 18),

          // ------------------------------------------------------
          // WEATHER
          // ------------------------------------------------------
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 13),

            decoration: BoxDecoration(
              color: Colors.white.withValues(alpha: 0.14),
              borderRadius: BorderRadius.circular(17),
              border: Border.all(color: Colors.white.withValues(alpha: 0.16)),
            ),

            child: Row(
              children: [
                const Text('🌤️', style: TextStyle(fontSize: 38)),

                const SizedBox(width: 12),

                const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '28°C',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 21,
                        fontWeight: FontWeight.w600,
                      ),
                    ),

                    SizedBox(height: 2),

                    Text(
                      'Jaipur, India',
                      style: TextStyle(color: Colors.white, fontSize: 12),
                    ),

                    SizedBox(height: 2),

                    Text(
                      'Partly Cloudy',
                      style: TextStyle(color: Colors.white70, fontSize: 10),
                    ),
                  ],
                ),

                const Spacer(),

                // Small map button
                GestureDetector(
                  onTap: _openGoogleMaps,
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 13,
                      vertical: 10,
                    ),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(13),
                    ),
                    child: const Row(
                      children: [
                        Icon(Icons.map, color: Color(0xff6875C5), size: 19),

                        SizedBox(width: 6),

                        Text(
                          'Map',
                          style: TextStyle(
                            color: Color(0xff4B579F),
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ============================================================
  // FILTER SECTION
  // ============================================================

  Widget _buildFilterSection() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 18),

      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Customize Your Trip',
            style: TextStyle(fontSize: 21, fontWeight: FontWeight.bold),
          ),

          const SizedBox(height: 15),

          Row(
            children: [
              Expanded(
                child: _filterCard(
                  icon: Icons.account_balance_wallet_outlined,
                  title: 'Budget',
                  value: selectedBudget,
                  onTap: _showBudgetSheet,
                ),
              ),

              const SizedBox(width: 10),

              Expanded(
                child: _filterCard(
                  icon: Icons.calendar_month_outlined,
                  title: 'Month',
                  value: selectedMonth,
                  onTap: _showMonthSheet,
                ),
              ),
            ],
          ),

          const SizedBox(height: 12),

          Row(
            children: [
              Expanded(
                child: _filterCard(
                  icon: Icons.interests_outlined,
                  title: 'Interest',
                  value: selectedInterest,
                  onTap: _showInterestSheet,
                ),
              ),

              const SizedBox(width: 10),

              Expanded(
                child: _filterCard(
                  icon: Icons.tune,
                  title: 'Mode',
                  value: selectedMode,
                  onTap: _showModeSheet,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  // ============================================================
  // FILTER CARD
  // ============================================================

  Widget _filterCard({
    required IconData icon,
    required String title,
    required String value,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,

      child: Container(
        height: 100,
        padding: const EdgeInsets.all(13),

        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(17),

          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.05),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),

        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, size: 25, color: const Color(0xff6570C2)),

            const Spacer(),

            Text(
              title,
              style: TextStyle(color: Colors.grey.shade600, fontSize: 11),
            ),

            const SizedBox(height: 2),

            Row(
              children: [
                Expanded(
                  child: Text(
                    value,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: Color(0xff164CB5),
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),

                const Icon(
                  Icons.keyboard_arrow_down,
                  size: 18,
                  color: Colors.grey,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  // ============================================================
  // TRAVEL TYPE
  // ============================================================

  Widget _buildTravelTypeSection() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 18),

      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Choose Your Travel Style',
            style: TextStyle(fontSize: 21, fontWeight: FontWeight.bold),
          ),

          const SizedBox(height: 15),

          Row(
            children: [
              Expanded(
                child: _travelTypeCard(
                  index: 0,
                  icon: Icons.business_outlined,
                  title: 'Agencies',
                  color: const Color(0xffE8E5FF),
                  iconColor: const Color(0xff6158C5),
                ),
              ),

              const SizedBox(width: 10),

              Expanded(
                child: _travelTypeCard(
                  index: 1,
                  icon: Icons.hiking,
                  title: 'Solo',
                  color: const Color(0xffE5F7FF),
                  iconColor: const Color(0xff238FC9),
                ),
              ),

              const SizedBox(width: 10),

              Expanded(
                child: _travelTypeCard(
                  index: 2,
                  icon: Icons.groups_outlined,
                  title: 'Family',
                  color: const Color(0xffE5F7E9),
                  iconColor: const Color(0xff29A268),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  // ============================================================
  // TRAVEL TYPE CARD
  // ============================================================

  Widget _travelTypeCard({
    required int index,
    required IconData icon,
    required String title,
    required Color color,
    required Color iconColor,
  }) {
    final bool selected = selectedType == index;

    return GestureDetector(
      onTap: () {
        setState(() {
          selectedType = index;
        });

        if (index == 0) {
          _showAgencyPlans();
        } else if (index == 1) {
          _showSoloPlans();
        } else {
          _showFamilyPlans();
        }
      },

      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),

        height: 125,

        padding: const EdgeInsets.all(12),

        decoration: BoxDecoration(
          color: color,
          borderRadius: BorderRadius.circular(18),

          border: selected ? Border.all(color: iconColor, width: 2) : null,
        ),

        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 34, color: iconColor),

            const SizedBox(height: 10),

            Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(
                color: Color(0xff172342),
                fontSize: 14,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ============================================================
  // POPULAR TRIPS
  // ============================================================

  Widget _buildPopularTrips() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 18),

      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Popular Trips',
            style: TextStyle(fontSize: 21, fontWeight: FontWeight.bold),
          ),

          const SizedBox(height: 15),

          _popularTripCard(
            image:
                'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80',
            title: 'Kedarnath Trek',
            duration: '6 Days / 5 Nights',
            price: '₹24,999',
          ),

          const SizedBox(height: 12),

          _popularTripCard(
            image:
                'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=600&q=80',
            title: 'Kedarnath via Haridwar',
            duration: '6 Days / 5 Nights',
            price: '₹21,499',
          ),

          const SizedBox(height: 12),

          _popularTripCard(
            image:
                'https://images.unsplash.com/photo-1524498250077-390f9e378fc0?auto=format&fit=crop&w=600&q=80',
            title: 'Kedarnath via Rishikesh',
            duration: '6 Days / 5 Nights',
            price: '₹22,999',
          ),
        ],
      ),
    );
  }

  // ============================================================
  // POPULAR TRIP CARD
  // ============================================================

  Widget _popularTripCard({
    required String image,
    required String title,
    required String duration,
    required String price,
  }) {
    return GestureDetector(
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => TripDetailsScreen(
              title: title,
              duration: duration,
              price: price,
            ),
          ),
        );
      },

      child: Container(
        height: 115,

        padding: const EdgeInsets.all(10),

        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(18),

          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.05),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),

        child: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(13),

              child: Image.network(
                image,
                width: 105,
                height: 95,
                fit: BoxFit.cover,

                errorBuilder: (context, error, stackTrace) {
                  return Container(
                    width: 105,
                    height: 95,
                    color: Colors.grey.shade300,
                    child: const Icon(Icons.image_not_supported),
                  );
                },
              ),
            ),

            const SizedBox(width: 14),

            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,

                children: [
                  Text(
                    title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,

                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),

                  const SizedBox(height: 8),

                  Text(
                    duration,
                    style: TextStyle(fontSize: 13, color: Colors.grey.shade600),
                  ),

                  const SizedBox(height: 8),

                  Text(
                    price,
                    style: const TextStyle(
                      color: Color(0xff164CB5),
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),

            const Icon(
              Icons.arrow_forward_ios,
              size: 18,
              color: Color(0xff667085),
            ),
          ],
        ),
      ),
    );
  }

  // ============================================================
  // BOTTOM NAVIGATION
  // ============================================================

  Widget _buildBottomNavigation() {
    return Container(
      height: 78,

      decoration: const BoxDecoration(
        gradient: LinearGradient(
          colors: [Color(0xffA2A7D8), Color(0xff7D8FCE)],
        ),

        borderRadius: BorderRadius.only(
          topLeft: Radius.circular(22),
          topRight: Radius.circular(22),
        ),
      ),

      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,

        children: [
          _bottomItem(Icons.home_outlined, 'Home', false),

          _bottomItem(Icons.luggage_outlined, 'My Trips', true),

          _bottomItem(Icons.favorite_border, 'Saved', false),

          _bottomItem(Icons.person_outline, 'Profile', false),
        ],
      ),
    );
  }

  Widget _bottomItem(IconData icon, String label, bool selected) {
    return GestureDetector(
      onTap: () {
        // Connect these to their respective screens later.
      },

      child: SizedBox(
        width: 70,

        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,

          children: [
            Icon(
              icon,
              size: 27,
              color: selected ? Colors.white : const Color(0xff293B76),
            ),

            const SizedBox(height: 3),

            Text(
              label,
              style: TextStyle(
                color: selected ? Colors.white : const Color(0xff293B76),

                fontSize: 10,

                fontWeight: selected ? FontWeight.bold : FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ============================================================
  // BUDGET BOTTOM SHEET
  // ============================================================

  void _showBudgetSheet() {
    _showSelectionSheet(
      title: 'Select Budget',
      options: [
        '₹10,000',
        '₹15,000',
        '₹20,000',
        '₹25,000',
        '₹30,000',
        '₹40,000+',
      ],
      currentValue: selectedBudget,
      onSelected: (value) {
        setState(() {
          selectedBudget = value;
        });
      },
    );
  }

  // ============================================================
  // MONTH BOTTOM SHEET
  // ============================================================

  void _showMonthSheet() {
    _showSelectionSheet(
      title: 'Select Month',
      options: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ],
      currentValue: selectedMonth,
      onSelected: (value) {
        setState(() {
          selectedMonth = value;
        });
      },
    );
  }

  // ============================================================
  // INTEREST BOTTOM SHEET
  // ============================================================

  void _showInterestSheet() {
    _showSelectionSheet(
      title: 'Select Interest',
      options: [
        'Culture',
        'Heritage',
        'Adventure',
        'Nature',
        'Peace',
        'Music',
        'Food',
        'Wildlife',
        'Beaches',
        'Mountains',
      ],
      currentValue: selectedInterest,
      onSelected: (value) {
        setState(() {
          selectedInterest = value;
        });
      },
    );
  }

  // ============================================================
  // MODE BOTTOM SHEET
  // ============================================================

  void _showModeSheet() {
    _showSelectionSheet(
      title: 'Select Travel Mode',
      options: [
        'By Road',
        'Railway',
        'Flight',
        'Road + Railway',
        'Road + Flight',
      ],
      currentValue: selectedMode,
      onSelected: (value) {
        setState(() {
          selectedMode = value;
        });
      },
    );
  }

  // ============================================================
  // GENERIC SELECTION SHEET
  // ============================================================

  void _showSelectionSheet({
    required String title,
    required List<String> options,
    required String currentValue,
    required Function(String) onSelected,
  }) {
    showModalBottomSheet(
      context: context,

      backgroundColor: Colors.transparent,

      isScrollControlled: true,

      builder: (context) {
        return Container(
          padding: const EdgeInsets.fromLTRB(20, 15, 20, 25),

          decoration: const BoxDecoration(
            color: Colors.white,

            borderRadius: BorderRadius.only(
              topLeft: Radius.circular(25),
              topRight: Radius.circular(25),
            ),
          ),

          child: SafeArea(
            child: Column(
              mainAxisSize: MainAxisSize.min,

              children: [
                Container(
                  width: 45,
                  height: 5,

                  decoration: BoxDecoration(
                    color: Colors.grey.shade300,
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),

                const SizedBox(height: 18),

                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 21,
                    fontWeight: FontWeight.bold,
                  ),
                ),

                const SizedBox(height: 15),

                ...options.map((option) {
                  final bool selected = option == currentValue;

                  return GestureDetector(
                    onTap: () {
                      onSelected(option);
                      Navigator.pop(context);
                    },

                    child: Container(
                      width: double.infinity,

                      margin: const EdgeInsets.only(bottom: 8),

                      padding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 14,
                      ),

                      decoration: BoxDecoration(
                        color: selected
                            ? const Color(0xffEEF0FF)
                            : const Color(0xffF8F9FC),

                        borderRadius: BorderRadius.circular(14),

                        border: Border.all(
                          color: selected
                              ? const Color(0xff7778C4)
                              : Colors.transparent,
                        ),
                      ),

                      child: Row(
                        children: [
                          Expanded(
                            child: Text(
                              option,
                              style: TextStyle(
                                fontSize: 15,
                                fontWeight: selected
                                    ? FontWeight.w600
                                    : FontWeight.w400,
                              ),
                            ),
                          ),

                          if (selected)
                            const Icon(
                              Icons.check_circle,
                              color: Color(0xff7778C4),
                            ),
                        ],
                      ),
                    ),
                  );
                }),
              ],
            ),
          ),
        );
      },
    );
  }

  // ============================================================
  // SOLO PLANS
  // ============================================================

  void _showSoloPlans() {
    _showTravelPlans(
      title: 'Solo Travel Plans',
      plans: [
        _Plan(
          title: 'Solo Explorer',
          budget: '₹18,000',
          interests: 'Culture • Heritage',
          duration: '5 Days / 4 Nights',
        ),
        _Plan(
          title: 'Mountain Escape',
          budget: '₹24,000',
          interests: 'Adventure • Nature',
          duration: '6 Days / 5 Nights',
        ),
        _Plan(
          title: 'Peaceful Journey',
          budget: '₹21,000',
          interests: 'Peace • Nature',
          duration: '5 Days / 4 Nights',
        ),
      ],
    );
  }

  // ============================================================
  // AGENCY PLANS
  // ============================================================

  void _showAgencyPlans() {
    _showTravelPlans(
      title: 'Travel Agencies',
      plans: [
        _Plan(
          title: 'Kedarnath Premium',
          budget: '₹28,000',
          interests: 'Heritage • Nature',
          duration: '6 Days / 5 Nights',
        ),
        _Plan(
          title: 'Kedarnath Adventure',
          budget: '₹23,000',
          interests: 'Adventure • Mountains',
          duration: '6 Days / 5 Nights',
        ),
      ],
    );
  }

  // ============================================================
  // FAMILY PLANS
  // ============================================================

  void _showFamilyPlans() {
    _showTravelPlans(
      title: 'Family Travel Plans',
      plans: [
        _Plan(
          title: 'Family Comfort',
          budget: '₹35,000',
          interests: 'Nature • Heritage',
          duration: '6 Days / 5 Nights',
        ),
        _Plan(
          title: 'Family Adventure',
          budget: '₹42,000',
          interests: 'Adventure • Nature',
          duration: '7 Days / 6 Nights',
        ),
      ],
    );
  }

  // ============================================================
  // TRAVEL PLAN SHEET
  // ============================================================

  void _showTravelPlans({required String title, required List<_Plan> plans}) {
    showModalBottomSheet(
      context: context,

      backgroundColor: Colors.transparent,

      isScrollControlled: true,

      builder: (context) {
        return Container(
          height: MediaQuery.of(context).size.height * 0.72,

          padding: const EdgeInsets.fromLTRB(18, 15, 18, 20),

          decoration: const BoxDecoration(
            color: Color(0xffF8F9FC),

            borderRadius: BorderRadius.only(
              topLeft: Radius.circular(28),
              topRight: Radius.circular(28),
            ),
          ),

          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,

            children: [
              Center(
                child: Container(
                  width: 45,
                  height: 5,

                  decoration: BoxDecoration(
                    color: Colors.grey.shade300,
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
              ),

              const SizedBox(height: 18),

              Text(
                title,
                style: const TextStyle(
                  fontSize: 23,
                  fontWeight: FontWeight.bold,
                ),
              ),

              const SizedBox(height: 5),

              Text(
                'Plans based on your selected preferences',
                style: TextStyle(color: Colors.grey.shade600, fontSize: 13),
              ),

              const SizedBox(height: 18),

              Expanded(
                child: ListView.builder(
                  itemCount: plans.length,

                  itemBuilder: (context, index) {
                    final plan = plans[index];

                    return GestureDetector(
                      onTap: () {
                        Navigator.pop(context);

                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => TripDetailsScreen(
                              title: plan.title,
                              duration: plan.duration,
                              price: plan.budget,
                            ),
                          ),
                        );
                      },

                      child: Container(
                        margin: const EdgeInsets.only(bottom: 12),

                        padding: const EdgeInsets.all(16),

                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(18),

                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.05),
                              blurRadius: 8,
                              offset: const Offset(0, 3),
                            ),
                          ],
                        ),

                        child: Row(
                          children: [
                            Container(
                              width: 55,
                              height: 55,

                              decoration: BoxDecoration(
                                color: const Color(0xffEEF0FF),
                                borderRadius: BorderRadius.circular(15),
                              ),

                              child: const Icon(
                                Icons.backpack_outlined,
                                color: Color(0xff6570C2),
                                size: 28,
                              ),
                            ),

                            const SizedBox(width: 14),

                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,

                                children: [
                                  Text(
                                    plan.title,
                                    style: const TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),

                                  const SizedBox(height: 5),

                                  Text(
                                    plan.duration,
                                    style: TextStyle(
                                      color: Colors.grey.shade600,
                                      fontSize: 12,
                                    ),
                                  ),

                                  const SizedBox(height: 7),

                                  Text(
                                    'Budget: ${plan.budget}',
                                    style: const TextStyle(
                                      color: Color(0xff164CB5),
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),

                                  const SizedBox(height: 5),

                                  Text(
                                    'Interests: ${plan.interests}',
                                    style: const TextStyle(
                                      fontSize: 11,
                                      color: Colors.black54,
                                    ),
                                  ),
                                ],
                              ),
                            ),

                            const Icon(
                              Icons.arrow_forward_ios,
                              size: 16,
                              color: Colors.grey,
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  // ============================================================
  // GOOGLE MAP
  // ============================================================

  void _openGoogleMaps() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Google Maps will open here.')),
    );

    // Later connect Google Maps API / URL launcher here.
  }
}

// ================================================================
// PLAN MODEL
// ================================================================

class _Plan {
  final String title;
  final String budget;
  final String interests;
  final String duration;

  _Plan({
    required this.title,
    required this.budget,
    required this.interests,
    required this.duration,
  });
}

// ================================================================
// TRIP DETAILS SCREEN
// ================================================================

class TripDetailsScreen extends StatelessWidget {
  final String title;
  final String duration;
  final String price;

  const TripDetailsScreen({
    super.key,
    required this.title,
    required this.duration,
    required this.price,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xffF8F9FC),

      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,

        title: const Text(
          'Trip Details',
          style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold),
        ),

        iconTheme: const IconThemeData(color: Colors.black),
      ),

      body: SingleChildScrollView(
        padding: const EdgeInsets.all(18),

        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,

          children: [
            Container(
              height: 230,
              width: double.infinity,

              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(22),

                image: const DecorationImage(
                  image: NetworkImage(
                    'https://images.unsplash.com/photo-1533130061792-64b345e4a833?auto=format&fit=crop&w=1200&q=80',
                  ),
                  fit: BoxFit.cover,
                ),
              ),
            ),

            const SizedBox(height: 20),

            Text(
              title,
              style: const TextStyle(fontSize: 26, fontWeight: FontWeight.bold),
            ),

            const SizedBox(height: 10),

            Text(
              duration,
              style: TextStyle(fontSize: 15, color: Colors.grey.shade600),
            ),

            const SizedBox(height: 12),

            Text(
              price,
              style: const TextStyle(
                color: Color(0xff164CB5),
                fontSize: 22,
                fontWeight: FontWeight.bold,
              ),
            ),

            const SizedBox(height: 25),

            const Text(
              'Trip Overview',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),

            const SizedBox(height: 12),

            _detailCard(
              icon: Icons.location_on_outlined,
              title: 'Route',
              value: 'Delhi → Kedarnath',
            ),

            _detailCard(
              icon: Icons.calendar_month_outlined,
              title: 'Duration',
              value: duration,
            ),

            _detailCard(
              icon: Icons.account_balance_wallet_outlined,
              title: 'Budget',
              value: price,
            ),

            _detailCard(
              icon: Icons.interests_outlined,
              title: 'Interests',
              value: 'Culture • Heritage • Nature',
            ),

            const SizedBox(height: 25),

            SizedBox(
              width: double.infinity,
              height: 52,

              child: ElevatedButton(
                onPressed: () {},

                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xff7D82C8),
                  foregroundColor: Colors.white,
                  elevation: 0,

                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(15),
                  ),
                ),

                child: const Text(
                  'Add Trip',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _detailCard({
    required IconData icon,
    required String title,
    required String value,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),

      padding: const EdgeInsets.all(14),

      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(15),
      ),

      child: Row(
        children: [
          Icon(icon, color: const Color(0xff6570C2)),

          const SizedBox(width: 12),

          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: TextStyle(color: Colors.grey.shade600, fontSize: 11),
              ),

              const SizedBox(height: 3),

              Text(
                value,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
