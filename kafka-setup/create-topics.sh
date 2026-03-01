#!/bin/bash
echo "Waiting for Kafka to be ready..."
sleep 10

KAFKA_BROKER="kafka:9092"

echo "Creating topic: gps.events"
/opt/kafka/bin/kafka-topics.sh --create --bootstrap-server "$KAFKA_BROKER" --replication-factor 1 --partitions 3 --topic "gps.events" --if-not-exists || true

echo "Creating topic: load.events"
/opt/kafka/bin/kafka-topics.sh --create --bootstrap-server "$KAFKA_BROKER" --replication-factor 1 --partitions 3 --topic "load.events" --if-not-exists || true

echo "Creating topic: pickup.requests"
/opt/kafka/bin/kafka-topics.sh --create --bootstrap-server "$KAFKA_BROKER" --replication-factor 1 --partitions 3 --topic "pickup.requests" --if-not-exists || true

echo "Creating topic: alerts.route_deviation"
/opt/kafka/bin/kafka-topics.sh --create --bootstrap-server "$KAFKA_BROKER" --replication-factor 1 --partitions 3 --topic "alerts.route_deviation" --if-not-exists || true

echo "Creating topic: routes.updated"
/opt/kafka/bin/kafka-topics.sh --create --bootstrap-server "$KAFKA_BROKER" --replication-factor 1 --partitions 3 --topic "routes.updated" --if-not-exists || true

echo "Creating topic: emissions.metrics"
/opt/kafka/bin/kafka-topics.sh --create --bootstrap-server "$KAFKA_BROKER" --replication-factor 1 --partitions 3 --topic "emissions.metrics" --if-not-exists || true

echo "Creating topic: driving.behavior"
/opt/kafka/bin/kafka-topics.sh --create --bootstrap-server "$KAFKA_BROKER" --replication-factor 1 --partitions 3 --topic "driving.behavior" --if-not-exists || true

echo "All topics created successfully!"
/opt/kafka/bin/kafka-topics.sh --list --bootstrap-server "$KAFKA_BROKER"
