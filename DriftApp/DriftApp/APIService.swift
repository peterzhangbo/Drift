import Foundation

class APIService {
    static let shared = APIService()
    private let baseURL = "https://your-worker-url.workers.dev" // Replace with actual
    
    func createBottle(content: String, latitude: Double, longitude: Double, duration: String, completion: @escaping (Result<Bottle, Error>) -> Void) {
        let url = URL(string: "\(baseURL)/bottles")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        // request.setValue("Bearer \(AuthManager.shared.token)", forHTTPHeaderField: "Authorization")
        
        let body: [String: Any] = [
            "content": content,
            "latitude": latitude,
            "longitude": longitude,
            "duration": duration
        ]
        
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)
        
        URLSession.shared.dataTask(with: request) { data, response, error in
            if let error = error { completion(.failure(error)); return }
            guard let data = data else { completion(.failure(NSError())); return }
            do {
                let result = try JSONDecoder().decode(BottleResponse.self, from: data)
                completion(.success(result.bottle))
            } catch { completion(.failure(error)) }
        }.resume()
    }
    
    func getNearbyBottles(latitude: Double, longitude: Double, completion: @escaping (Result<[Bottle], Error>) -> Void) {
        let url = URL(string: "\(baseURL)/bottles/nearby")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        let body: [String: Any] = ["latitude": latitude, "longitude": longitude]
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)
        
        URLSession.shared.dataTask(with: request) { data, response, error in
            if let error = error { completion(.failure(error)); return }
            guard let data = data else { completion(.failure(NSError())); return }
            do {
                let result = try JSONDecoder().decode(BottlesResponse.self, from: data)
                completion(.success(result.bottles))
            } catch { completion(.failure(error)) }
        }.resume()
    }
    
    func openBottle(bottleId: String, latitude: Double, longitude: Double, completion: @escaping (Result<BottleDetail, Error>) -> Void) {
        let url = URL(string: "\(baseURL)/bottles/\(bottleId)/open")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        let body: [String: Any] = ["latitude": latitude, "longitude": longitude]
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)
        
        URLSession.shared.dataTask(with: request) { data, response, error in
            if let error = error { completion(.failure(error)); return }
            guard let data = data else { completion(.failure(NSError())); return }
            do {
                let result = try JSONDecoder().decode(BottleDetail.self, from: data)
                completion(.success(result))
            } catch { completion(.failure(error)) }
        }.resume()
    }
    
    func postComment(bottleId: String, content: String, latitude: Double, longitude: Double, completion: @escaping (Result<Comment, Error>) -> Void) {
        let url = URL(string: "\(baseURL)/bottles/\(bottleId)/comments")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        let body: [String: Any] = ["content": content, "latitude": latitude, "longitude": longitude]
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)
        
        URLSession.shared.dataTask(with: request) { data, response, error in
            if let error = error { completion(.failure(error)); return }
            guard let data = data else { completion(.failure(NSError())); return }
            do {
                let result = try JSONDecoder().decode(CommentResponse.self, from: data)
                completion(.success(result.comment))
            } catch { completion(.failure(error)) }
        }.resume()
    }
    
    func getMyBottles(completion: @escaping (Result<[Bottle], Error>) -> Void) {
        let url = URL(string: "\(baseURL)/me/bottles")!
        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        URLSession.shared.dataTask(with: request) { data, response, error in
            if let error = error { completion(.failure(error)); return }
            guard let data = data else { completion(.failure(NSError())); return }
            do {
                let result = try JSONDecoder().decode(BottlesResponse.self, from: data)
                completion(.success(result.bottles))
            } catch { completion(.failure(error)) }
        }.resume()
    }
    
    func reportTarget(targetType: String, targetId: String, reason: String, completion: @escaping (Result<Void, Error>) -> Void) {
        let url = URL(string: "\(baseURL)/reports")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        let body: [String: Any] = ["targetType": targetType, "targetId": targetId, "reason": reason]
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)
        
        URLSession.shared.dataTask(with: request) { data, response, error in
            if let error = error { completion(.failure(error)); return }
            completion(.success(()))
        }.resume()
    }
}

struct BottleResponse: Codable { let bottle: Bottle }
struct BottlesResponse: Codable { let bottles: [Bottle] }
struct CommentResponse: Codable { let comment: Comment }
struct BottleDetail: Codable { let bottle: Bottle; let comments: [Comment] }
