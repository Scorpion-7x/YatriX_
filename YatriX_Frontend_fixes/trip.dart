import 'package:flutter/material.dart';
import 'new_trip.dart';

class TripScreen extends StatefulWidget {
  const TripScreen({super.key});

  @override
  State<TripScreen> createState() => _TripScreenState();
}

class _TripScreenState extends State<TripScreen> {
  int selectedTab = 0;

  final TextEditingController startingPointController = TextEditingController();

  final TextEditingController destinationController = TextEditingController();

  @override
  void dispose() {
    startingPointController.dispose();
    destinationController.dispose();
    super.dispose();
  }

  // ============================================================
  // SEARCH TRIP
  // ============================================================

  void searchTrip() {
    final String startingPoint = startingPointController.text.trim();

    final String destination = destinationController.text.trim();

    // ----------------------------------------------------------
    // VALIDATION
    // ----------------------------------------------------------

    if (startingPoint.isEmpty || destination.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please enter both starting point and destination'),
        ),
      );

      return;
    }

    // ----------------------------------------------------------
    // OPEN DETAILS PAGE
    // ----------------------------------------------------------

    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => NewTrip(
          startingPoint: startingPoint,
          destination: destination,
          ),
      ),
    );
  }

  // ============================================================
  // MAIN BUILD
  // ============================================================

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xffF8F9FC),

      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        centerTitle: false,

        title: const Text(
          'Trips',
          style: TextStyle(
            color: Colors.black,
            fontSize: 24,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),

      body: Column(
        children: [
          // ======================================================
          // MAIN CONTENT
          // ======================================================
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(18),

              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,

                children: [
                  // ==================================================
                  // CREATE TRIP
                  // ==================================================
                  const Text(
                    'Create Trip',

                    style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                  ),

                  const SizedBox(height: 8),

                  Text(
                    'Plan your next journey',

                    style: TextStyle(fontSize: 14, color: Colors.grey.shade600),
                  ),

                  const SizedBox(height: 25),

                  // ==================================================
                  // STARTING POINT
                  // ==================================================
                  const Text(
                    'Starting Point',

                    style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
                  ),

                  const SizedBox(height: 8),

                  TextField(
                    controller: startingPointController,

                    decoration: InputDecoration(
                      hintText: 'Enter starting location',

                      prefixIcon: const Icon(
                        Icons.trip_origin,
                        color: Color(0xff7778C4),
                      ),

                      filled: true,
                      fillColor: Colors.white,

                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(15),
                        borderSide: BorderSide.none,
                      ),
                    ),
                  ),

                  const SizedBox(height: 20),

                  // ==================================================
                  // DESTINATION
                  // ==================================================
                  const Text(
                    'Destination',

                    style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
                  ),

                  const SizedBox(height: 8),

                  TextField(
                    controller: destinationController,

                    decoration: InputDecoration(
                      hintText: 'Enter destination',

                      prefixIcon: const Icon(
                        Icons.location_on_outlined,
                        color: Color(0xff7778C4),
                      ),

                      filled: true,
                      fillColor: Colors.white,

                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(15),
                        borderSide: BorderSide.none,
                      ),
                    ),
                  ),

                  const SizedBox(height: 25),

                  // ==================================================
                  // SEARCH BUTTON
                  // ==================================================
                  SizedBox(
                    width: double.infinity,
                    height: 52,

                    child: ElevatedButton(
                      onPressed: searchTrip,

                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xff7D82C8),
                        foregroundColor: Colors.white,
                        elevation: 0,

                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(15),
                        ),
                      ),

                      child: const Row(
                        mainAxisAlignment: MainAxisAlignment.center,

                        children: [
                          Icon(Icons.search),

                          SizedBox(width: 8),

                          Text(
                            'Search Trips',

                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),

                  const SizedBox(height: 35),

                  // ==================================================
                  // CURRENT TAB
                  // ==================================================
                  _buildSelectedTripContent(),

                  const SizedBox(height: 20),
                ],
              ),
            ),
          ),

          // ========================================================
          // BOTTOM NAVIGATION
          // ========================================================
          _buildTripNavigation(),
        ],
      ),
    );
  }

  // ============================================================
  // SELECTED TAB CONTENT
  // ============================================================

  Widget _buildSelectedTripContent() {
    switch (selectedTab) {
      case 0:
        return _buildUpcomingTrips();

      case 1:
        return _buildActiveTrips();

      case 2:
        return _buildHistory();

      default:
        return _buildUpcomingTrips();
    }
  }

  // ============================================================
  // UPCOMING TRIPS
  // ============================================================

  Widget _buildUpcomingTrips() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,

      children: [
        const Text(
          'Upcoming Trips',

          style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
        ),

        const SizedBox(height: 15),

        _emptyTripCard(
          icon: Icons.calendar_month_outlined,
          title: 'No upcoming trips',
          subtitle: 'Your upcoming trips will appear here.',
        ),
      ],
    );
  }

  // ============================================================
  // ACTIVE TRIPS
  // ============================================================

  Widget _buildActiveTrips() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,

      children: [
        const Text(
          'Active Trips',

          style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
        ),

        const SizedBox(height: 15),

        _emptyTripCard(
          icon: Icons.directions_car_outlined,
          title: 'No active trips',
          subtitle: 'Trips you are currently travelling will appear here.',
        ),
      ],
    );
  }

  // ============================================================
  // HISTORY
  // ============================================================

  Widget _buildHistory() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,

      children: [
        const Text(
          'Trip History',

          style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
        ),

        const SizedBox(height: 15),

        _emptyTripCard(
          icon: Icons.history,
          title: 'No trip history',
          subtitle: 'Your completed trips will appear here.',
        ),
      ],
    );
  }

  // ============================================================
  // EMPTY TRIP CARD
  // ============================================================

  Widget _emptyTripCard({
    required IconData icon,
    required String title,
    required String subtitle,
  }) {
    return Container(
      width: double.infinity,

      padding: const EdgeInsets.all(25),

      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),

        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),

      child: Column(
        children: [
          Icon(icon, size: 45, color: const Color(0xff7D82C8)),

          const SizedBox(height: 12),

          Text(
            title,

            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),

          const SizedBox(height: 5),

          Text(
            subtitle,

            textAlign: TextAlign.center,

            style: TextStyle(fontSize: 13, color: Colors.grey.shade600),
          ),
        ],
      ),
    );
  }

  // ============================================================
  // BOTTOM NAVIGATION
  // ============================================================

  Widget _buildTripNavigation() {
    return Container(
      height: 85,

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
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,

        children: [
          _tripNavItem(
            icon: Icons.calendar_month_outlined,
            label: 'Upcoming',
            index: 0,
          ),

          _tripNavItem(
            icon: Icons.directions_car_outlined,
            label: 'Active',
            index: 1,
          ),

          _tripNavItem(icon: Icons.history, label: 'History', index: 2),
        ],
      ),
    );
  }

  // ============================================================
  // BOTTOM NAV ITEM
  // ============================================================

  Widget _tripNavItem({
    required IconData icon,
    required String label,
    required int index,
  }) {
    final bool selected = selectedTab == index;

    return GestureDetector(
      onTap: () {
        setState(() {
          selectedTab = index;
        });
      },

      child: SizedBox(
        width: 90,

        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,

          children: [
            Icon(
              icon,
              size: 27,
              color: selected ? Colors.white : const Color(0xff293B76),
            ),

            const SizedBox(height: 4),

            Text(
              label,

              style: TextStyle(
                color: selected ? Colors.white : const Color(0xff293B76),

                fontSize: 11,

                fontWeight: selected ? FontWeight.bold : FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
